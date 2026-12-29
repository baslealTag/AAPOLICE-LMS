const models = require("../../models");
const { toCents, toDecimal, toText, sum } = require("../../utils/money");
const {
  invalid,
  conflict,
  notFound,
  readId,
  readText,
  readChoice,
  readDate,
  readAmount,
  loadOwned,
  inTransaction,
  lockStudent,
  audit,
  numberFor,
  sameId,
} = require("./core");
const ledger = require("./ledger");
const { OPEN, allocate, allocateSponsored, setPaid, applyCredit } = require("./invoices");

const { PaymentModel, StudentInvoiceModel } = models;
const METHODS = PaymentModel.schema.path("method").enumValues;
const PAYERS = PaymentModel.schema.path("payerType").enumValues;

const optionalText = (value, field) =>
  value === undefined ? undefined : readText(value, field);

// Records that money arrived. It does not count until it is confirmed.
// Sending the same Idempotency-Key again returns the first record.
const recordPayment = async (ctx, body = {}, key) => {
  const idempotencyKey = readText(key, "The Idempotency-Key header");
  const amount = readAmount(body.amount);
  const paidAt = readDate(body.paidAt, "paidAt");
  if (paidAt > new Date()) throw invalid("invalid_date", "paidAt is in the future.");
  const provider = optionalText(body.provider, "provider")?.toLowerCase();
  const providerReference = optionalText(body.providerReference, "providerReference");
  const method = readChoice(body.method, METHODS, "method");
  if (method !== "cash" && !(provider && providerReference)) {
    throw invalid(
      "missing_value",
      "provider and providerReference are required unless the method is cash.",
    );
  }
  const payerType = readChoice(body.payerType || "student", PAYERS, "payerType");
  // Money for one student names the student. Money for several, or from a
  // registered sponsor, names no student; finance then divides it by hand.
  const forStudent = body.studentId !== undefined;
  const studentId = forStudent ? readId(body.studentId, "studentId") : undefined;
  const sponsorId =
    body.sponsorId === undefined ? undefined : readId(body.sponsorId, "sponsorId");
  if (!forStudent) {
    if (!["sponsor", "government"].includes(payerType)) {
      throw invalid("missing_value", "studentId is required unless a sponsor pays.");
    }
    if (!sponsorId && !body.payerName) {
      throw invalid("missing_value", "sponsorId or payerName is required.");
    }
  }
  if (sponsorId && (forStudent || body.costSharingAccountId)) {
    throw invalid(
      "invalid_value",
      "A sponsor's payment names no student. Say who it is for in allocations.",
    );
  }
  if (body.costSharingAccountId && !forStudent) {
    throw invalid("missing_value", "studentId is required for one cost-sharing account.");
  }
  const values = {
    studentId,
    sponsorId,
    amount: toDecimal(amount),
    currency: optionalText(body.currency, "currency")?.toUpperCase() || "ETB",
    method,
    provider,
    providerReference,
    paidAt,
    payerType,
    payerName: optionalText(body.payerName, "payerName"),
    costSharingAccountId: body.costSharingAccountId
      ? readId(body.costSharingAccountId, "costSharingAccountId")
      : undefined,
  };

  const findExisting = async (session = null) => {
    const existing = await PaymentModel.findOne({
      tenantId: ctx.tenantId,
      idempotencyKey,
    }).session(session);
    if (!existing) return null;
    const same = Object.keys(values).every(
      (field) => String(existing[field] ?? "") === String(values[field] ?? ""),
    );
    if (!same) {
      throw conflict(
        "idempotency_key_reused",
        "This Idempotency-Key was used for a different payment.",
      );
    }
    return existing;
  };

  try {
    return await inTransaction(async (session) => {
      const existing = await findExisting(session);
      if (existing) return existing;
      const student = forStudent
        ? await loadOwned(ctx, "StudentModel", studentId, session)
        : null;
      if (sponsorId) await loadOwned(ctx, "SponsorModel", sponsorId, session);
      if (values.costSharingAccountId) {
        const account = await loadOwned(
          ctx,
          "StudentCostSharingAccountModel",
          values.costSharingAccountId,
          session,
        );
        if (!sameId(account.studentId, studentId)) throw notFound("StudentCostSharingAccount");
        if (account.currency !== values.currency) {
          throw invalid("currency_mismatch", "The account uses another currency.");
        }
      }
      const payment = new PaymentModel({
        ...values,
        tenantId: ctx.tenantId,
        personId: student?.personId,
        idempotencyKey,
        unallocatedAmount: values.costSharingAccountId ? toDecimal(0n) : values.amount,
        createdBy: ctx.userId,
      });
      payment.paymentNumber = numberFor("RCT", payment._id);
      await payment.save({ session });
      await audit(ctx, session, {
        action: "record_payment",
        entityType: "PaymentModel",
        entityId: payment._id,
        details: { paymentNumber: payment.paymentNumber, amount: toText(amount) },
      });
      return payment;
    });
  } catch (error) {
    if (error?.code !== 11000) throw error;
    // Two identical requests at the same moment: the first one won.
    const existing = await findExisting();
    if (existing) return existing;
    throw conflict(
      "duplicate_reference",
      "This provider reference is already recorded.",
    );
  }
};

// One transaction locks every student it helps, so the list has a limit.
// /payments/:id/allocate can be called again for the rest.
const MOST_PARTS = 200;
const readAllocations = (list) => {
  if (list === undefined) return null;
  if (!Array.isArray(list) || !list.length || list.length > MOST_PARTS) {
    throw invalid("invalid_value", `allocations must be a list of 1 to ${MOST_PARTS}.`);
  }
  const parts = list.map((part) => {
    if (Boolean(part?.invoiceId) === Boolean(part?.costSharingAccountId)) {
      throw invalid(
        "invalid_value",
        "Each allocation names an invoiceId or a costSharingAccountId.",
      );
    }
    return {
      invoiceId: part.invoiceId && readId(part.invoiceId, "invoiceId"),
      costSharingAccountId:
        part.costSharingAccountId &&
        readId(part.costSharingAccountId, "costSharingAccountId"),
      amount: readAmount(part.amount, "allocation amount"),
    };
  });
  const targets = parts.map((part) => String(part.invoiceId || part.costSharingAccountId));
  if (new Set(targets).size !== parts.length) {
    throw invalid("invalid_value", "allocations name one invoice or account twice.");
  }
  return parts;
};

const checkInvoice = (payment, invoice, amount) => {
  if (invoice.currency !== payment.currency) {
    throw invalid("currency_mismatch", "The invoice uses another currency.");
  }
  if (!OPEN.includes(invoice.status) || amount > toCents(invoice.totals.balance)) {
    throw conflict("above_balance", "An allocation is more than the invoice balance.");
  }
};

// Divides a payment that names no student. Every part posts its own ledger
// line for the student it helps. What is left stays with the payer.
const divideSponsored = async (ctx, session, payment, parts) => {
  if (sum(parts.map((part) => part.amount)) > toCents(payment.unallocatedAmount)) {
    throw invalid("above_payment", "The allocations are more than the money that is left.");
  }
  const targets = [];
  for (const part of parts) {
    const target = part.invoiceId
      ? await loadOwned(ctx, "StudentInvoiceModel", part.invoiceId, session)
      : await loadOwned(
          ctx,
          "StudentCostSharingAccountModel",
          part.costSharingAccountId,
          session,
        );
    if (!target.studentId) {
      throw invalid("no_student", "This invoice has no student account.");
    }
    if (part.invoiceId && target.sponsorId && !sameId(target.sponsorId, payment.sponsorId)) {
      throw conflict("other_sponsor", "This invoice belongs to another sponsor.");
    }
    targets.push(target);
  }
  // Always in the same order, so two payments cannot wait for each other.
  const students = [...new Set(targets.map((target) => String(target.studentId)))].sort();
  for (const studentId of students) await lockStudent(ctx, studentId, session);

  for (const [index, { invoiceId, amount }] of parts.entries()) {
    const target = targets[index];
    if (invoiceId) {
      checkInvoice(payment, target, amount);
      await allocateSponsored(ctx, session, payment, target, amount);
      continue;
    }
    if (target.currency !== payment.currency) {
      throw invalid("currency_mismatch", "The account uses another currency.");
    }
    if (amount > toCents(target.totals.balance)) {
      throw conflict("above_balance", "An allocation is more than the debt.");
    }
    payment.allocations.push({
      costSharingAccountId: target._id,
      amount: toDecimal(amount),
      allocatedAt: new Date(),
      allocatedBy: ctx.userId,
    });
    payment.unallocatedAmount = toDecimal(toCents(payment.unallocatedAmount) - amount);
    await payment.save({ session });
    await ledger.post(ctx, session, {
      studentId: target.studentId,
      enrollmentId: target.enrollmentId,
      costSharingAccountId: target._id,
      paymentId: payment._id,
      currency: payment.currency,
      entryType: "payment",
      direction: "credit",
      amount,
      idempotencyKey: `payment:${payment._id}:${payment.allocations.at(-1)._id}`,
    });
    await ledger.refreshAccount(ctx, session, target._id);
  }
};

// Gives money that is left on a confirmed sponsor payment to more students.
const allocatePayment = (ctx, id, body) => {
  const parts = readAllocations(body?.allocations || []);
  return inTransaction(async (session) => {
    const payment = await loadOwned(ctx, "PaymentModel", id, session);
    if (payment.studentId || payment.status !== "confirmed") {
      throw conflict("not_divisible", "Only a confirmed sponsor payment is divided here.");
    }
    await divideSponsored(ctx, session, payment, parts);
    await audit(ctx, session, {
      action: "allocate_payment",
      entityType: "PaymentModel",
      entityId: payment._id,
      details: {
        paymentNumber: payment.paymentNumber,
        amount: toText(sum(parts.map((part) => part.amount))),
        parts: parts.length,
      },
    });
    return payment;
  });
};

// Confirms that the money is real, then pays the named invoices. A student's
// payment then pays the oldest unpaid ones, and what is left stays as credit. A
// sponsor's payment pays only what is named.
const confirmPayment = (ctx, id, body = {}) => {
  const wanted = readAllocations(body.allocations);
  const note = optionalText(body.note, "note");
  return inTransaction(async (session) => {
    const found = await loadOwned(ctx, "PaymentModel", id, session);
    if (found.studentId) await lockStudent(ctx, found.studentId, session);
    if (found.status === "confirmed") return found; // A retry.
    if (found.status !== "pending" || found.direction !== "incoming") {
      throw conflict("not_pending", "Only a pending incoming payment can be confirmed.");
    }
    const payment = found;
    const amount = toCents(payment.amount);
    payment.status = "confirmed";
    payment.confirmedAt = new Date();
    payment.verification = {
      method: "manual",
      verifiedAt: payment.confirmedAt,
      verifiedBy: ctx.userId,
      note,
    };

    const line = {
      studentId: payment.studentId,
      currency: payment.currency,
      paymentId: payment._id,
      entryType: "payment",
      direction: "credit",
      amount,
    };
    if (!payment.studentId) {
      await payment.save({ session });
      if (wanted) await divideSponsored(ctx, session, payment, wanted);
    } else if (payment.costSharingAccountId) {
      if (wanted) {
        throw invalid("invalid_value", "A cost-sharing repayment has no allocations.");
      }
      const account = await loadOwned(
        ctx,
        "StudentCostSharingAccountModel",
        payment.costSharingAccountId,
        session,
      );
      if (amount > toCents(account.totals.balance)) {
        throw conflict("above_balance", "The payment is more than the debt.", {
          balance: String(account.totals.balance),
        });
      }
      await payment.save({ session });
      await ledger.post(ctx, session, {
        ...line,
        enrollmentId: account.enrollmentId,
        costSharingAccountId: account._id,
      });
      await ledger.refreshAccount(ctx, session, account._id);
    } else {
      if (wanted) {
        if (sum(wanted.map((part) => part.amount)) > amount) {
          throw invalid("above_payment", "The allocations are more than the payment.");
        }
        for (const part of wanted) {
          if (!part.invoiceId) {
            throw invalid("invalid_value", "Record a cost-sharing repayment on its own.");
          }
          const invoice = await loadOwned(
            ctx,
            "StudentInvoiceModel",
            part.invoiceId,
            session,
          );
          if (!sameId(invoice.studentId, payment.studentId) || invoice.sponsorId) {
            throw notFound("StudentInvoice");
          }
          checkInvoice(payment, invoice, part.amount);
          allocate(ctx, payment, invoice, part.amount);
          await invoice.save({ session });
        }
      }
      await payment.save({ session });
      await ledger.post(ctx, session, line);
      await applyCredit(ctx, session, payment.studentId, payment.currency);
    }
    await audit(ctx, session, {
      action: "confirm_payment",
      entityType: "PaymentModel",
      entityId: payment._id,
      details: { paymentNumber: payment.paymentNumber, amount: toText(amount) },
    });
    return PaymentModel.findById(payment._id).session(session);
  });
};

// For a payment that turned out not to be real. A pending one is rejected; a
// confirmed one gets opposite ledger lines and its invoices are owed again.
const reversePayment = (ctx, id, body) => {
  const reason = readText(body?.reason, "reason");
  return inTransaction(async (session) => {
    const payment = await loadOwned(ctx, "PaymentModel", id, session);
    const helped = payment.studentId
      ? [payment.studentId]
      : await models.StudentAccountTransactionModel.distinct("studentId", {
          tenantId: ctx.tenantId,
          paymentId: payment._id,
        }).session(session);
    for (const studentId of helped.map(String).sort()) {
      await lockStudent(ctx, studentId, session);
    }
    const wasConfirmed = payment.status === "confirmed";
    if (!wasConfirmed && payment.status !== "pending") {
      throw conflict("not_reversible", "This payment is already closed.");
    }
    if (wasConfirmed) {
      for (const allocation of payment.allocations) {
        if (!allocation.invoiceId) continue;
        const invoice = await StudentInvoiceModel.findOne({
          _id: allocation.invoiceId,
          tenantId: ctx.tenantId,
        }).session(session);
        setPaid(invoice, toCents(invoice.totals.paid) - toCents(allocation.amount));
        await invoice.save({ session });
      }
      await ledger.reverseAll(
        ctx,
        session,
        { paymentId: payment._id, entryType: "payment" },
        reason,
      );
      payment.reversedAt = new Date();
      payment.reversedBy = ctx.userId;
    }
    payment.status = wasConfirmed ? "reversed" : "rejected";
    payment.current = "no"; // The bank reference may be recorded again.
    payment.statusReason = { en: reason };
    await payment.save({ session });
    const accounts = [payment, ...payment.allocations]
      .map((entry) => entry.costSharingAccountId)
      .filter(Boolean);
    for (const accountId of wasConfirmed ? accounts : []) {
      await ledger.refreshAccount(ctx, session, accountId);
    }
    await audit(ctx, session, {
      action: wasConfirmed ? "reverse_payment" : "reject_payment",
      entityType: "PaymentModel",
      entityId: payment._id,
      reason,
      details: { paymentNumber: payment.paymentNumber },
    });
    return payment;
  });
};

module.exports = { recordPayment, confirmPayment, allocatePayment, reversePayment };
