const models = require("../../models");
const { toCents, toDecimal, sum, least } = require("../../utils/money");
const {
  invalid,
  conflict,
  readText,
  loadOwned,
  inTransaction,
  lockStudent,
  audit,
  numberFor,
  sameId,
} = require("./core");
const ledger = require("./ledger");
const { coverageOf } = require("./coverage");

const { StudentInvoiceModel, PaymentModel } = models;
const OPEN = ["issued", "partially_paid"];
const DAY = 86400000;

// Sets paid, balance and status after money was added or taken away.
const setPaid = (invoice, paid) => {
  const total = toCents(invoice.totals.total);
  invoice.totals.paid = toDecimal(paid);
  invoice.totals.balance = toDecimal(total - paid);
  if (paid >= total) invoice.status = "paid";
  else invoice.status = paid > 0n ? "partially_paid" : "issued";
};

// The open invoices that count against a student under a policy. Paying is the
// sponsor's duty for a sponsor's invoice, so it counts only when the policy
// says so.
const countedDebts = (ctx, policy, { studentId, enrollmentId }) => ({
  tenantId: ctx.tenantId,
  studentId,
  status: { $in: OPEN },
  ...(policy.debtRules.sponsorInvoices === "count" ? {} : { sponsorId: null }),
  ...(policy.debtRules.scope === "enrollment"
    ? { enrollmentId: { $in: [null, enrollmentId] } }
    : {}),
});

// Moves part of a confirmed payment onto one invoice.
const allocate = (ctx, payment, invoice, amount) => {
  payment.allocations.push({
    invoiceId: invoice._id,
    amount: toDecimal(amount),
    allocatedAt: new Date(),
    allocatedBy: ctx.userId,
  });
  payment.unallocatedAmount = toDecimal(
    toCents(payment.unallocatedAmount) - amount,
  );
  setPaid(invoice, toCents(invoice.totals.paid) + amount);
};

// Gives part of a sponsor's payment to one invoice. Such a payment has no
// ledger line of its own, so each part posts one for the student it helps.
const allocateSponsored = async (ctx, session, payment, invoice, amount) => {
  allocate(ctx, payment, invoice, amount);
  await invoice.save({ session });
  await payment.save({ session });
  await ledger.post(ctx, session, {
    studentId: invoice.studentId,
    enrollmentId: invoice.enrollmentId,
    academicTermId: invoice.academicTermId,
    sponsorId: invoice.sponsorId,
    invoiceId: invoice._id,
    paymentId: payment._id,
    currency: payment.currency,
    entryType: "payment",
    direction: "credit",
    amount,
    idempotencyKey: `payment:${payment._id}:${payment.allocations.at(-1)._id}`,
  });
};

// Uses a student's unspent money for the oldest unpaid invoices. A sponsor's
// payment has no studentId, so it is never touched here.
const applyCredit = async (ctx, session, studentId, currency) => {
  const payments = await PaymentModel.find({
    tenantId: ctx.tenantId,
    studentId,
    currency,
    direction: "incoming",
    status: "confirmed",
    costSharingAccountId: null,
  })
    .sort({ paidAt: 1, _id: 1 })
    .session(session);
  const invoices = await StudentInvoiceModel.find({
    tenantId: ctx.tenantId,
    studentId,
    sponsorId: null,
    currency,
    status: { $in: OPEN },
  })
    .sort({ issuedAt: 1, _id: 1 })
    .session(session);
  for (const payment of payments) {
    for (const invoice of invoices) {
      const amount = least(
        toCents(payment.unallocatedAmount),
        toCents(invoice.totals.balance),
      );
      if (amount > 0n) allocate(ctx, payment, invoice, amount);
    }
  }
  for (const record of [...payments, ...invoices]) {
    if (record.isModified()) await record.save({ session });
  }
};

const installmentsOf = (fee, total, issuedAt) => {
  let left = total;
  const plan = [...fee.installmentPlan].sort((a, b) => a.sequence - b.sequence);
  return plan.map((part, index) => {
    const share = (total * BigInt(Math.round(part.percent * 10000))) / 1000000n;
    const amount = index === plan.length - 1 ? left : share;
    left -= amount;
    return {
      sequence: part.sequence,
      amount: toDecimal(amount),
      dueAt: new Date(issuedAt.getTime() + part.dueDaysAfterIssue * DAY),
    };
  });
};

const invoiceLines = (lines) =>
  lines.map((line) => ({
    ...line,
    unitAmount: toDecimal(line.unitAmount),
    amount: toDecimal(line.amount),
  }));

const logIssue = (ctx, session, invoice) =>
  audit(ctx, session, {
    action: "issue_invoice",
    entityType: "StudentInvoiceModel",
    entityId: invoice._id,
    details: {
      invoiceNumber: invoice.invoiceNumber,
      total: String(invoice.totals.total),
      sponsorId: invoice.sponsorId,
      financialPolicyVersionId: invoice.financialPolicyVersionId,
      feeScheduleVersionId: invoice.feeScheduleVersionId,
    },
  });

// The sponsor's own invoice for one student. It is posted on the sponsor's
// balance, so the student's statement shows no debt for it.
const issueToSponsor = async (ctx, session, main, { sponsorship, lines, total }) => {
  const invoice = new StudentInvoiceModel({
    tenantId: ctx.tenantId,
    personId: main.personId,
    studentId: main.studentId,
    enrollmentId: main.enrollmentId,
    academicTermId: main.academicTermId,
    sponsorId: sponsorship.sponsorId,
    splitFromInvoiceId: main._id,
    feeScheduleVersionId: main.feeScheduleVersionId,
    financialPolicyVersionId: main.financialPolicyVersionId,
    source: main.source,
    idempotencyKey: `${main.idempotencyKey}:sponsorship:${sponsorship._id}`,
    currency: main.currency,
    lines: invoiceLines(lines),
    totals: { subtotal: toDecimal(total), total: toDecimal(total) },
    issuedAt: main.issuedAt,
    issuedBy: ctx.userId,
    dueAt: new Date(main.issuedAt.getTime() + sponsorship.paymentDueDays * DAY),
    createdBy: ctx.userId,
  });
  invoice.invoiceNumber = numberFor("SPI", invoice._id, main.issuedAt);
  setPaid(invoice, 0n);
  await invoice.save({ session });
  await ledger.post(ctx, session, {
    studentId: main.studentId,
    enrollmentId: main.enrollmentId,
    academicTermId: main.academicTermId,
    sponsorId: sponsorship.sponsorId,
    invoiceId: invoice._id,
    currency: main.currency,
    entryType: "charge",
    direction: "debit",
    amount: total,
  });
  await logIssue(ctx, session, invoice);
  return invoice;
};

// Puts sponsor money that was on a replaced invoice onto the new one.
const reapply = async (ctx, session, invoice, released) => {
  for (const part of released) {
    if (String(part.sponsorId || "") !== String(invoice.sponsorId || "")) continue;
    const amount = least(part.amount, toCents(invoice.totals.balance));
    if (amount <= 0n) continue;
    const payment = await PaymentModel.findById(part.paymentId).session(session);
    await allocateSponsored(ctx, session, payment, invoice, amount);
    part.amount -= amount;
  }
};

// Issues one invoice and its ledger lines, and one more for each sponsor that
// pays a part. line.owed is the student's part of a line; the rest is funded
// by the government. The caller has locked the student and calculated every
// amount; nothing here comes from a request.
const issue = async (ctx, session, input) => {
  const { student, enrollment, policy, fee, lines, released = [] } = input;
  const issuedAt = new Date();
  const subtotal = sum(lines.map((line) => line.amount));
  const funded = subtotal - sum(lines.map((line) => line.owed));
  const covered =
    input.covered ||
    (await coverageOf(ctx, session, {
      enrollment,
      academicTermId: input.academicTermId,
      currency: fee.currency,
      lines,
    }));
  const discount = funded + sum(covered.map((part) => part.total));
  const total = subtotal - discount;
  const installments = total > 0n ? installmentsOf(fee, total, issuedAt) : [];
  const invoice = new StudentInvoiceModel({
    tenantId: ctx.tenantId,
    personId: student.personId,
    studentId: student._id,
    enrollmentId: enrollment._id,
    academicTermId: input.academicTermId,
    feeScheduleVersionId: fee._id,
    financialPolicyVersionId: policy._id,
    source: input.source,
    idempotencyKey: input.idempotencyKey,
    currency: fee.currency,
    lines: invoiceLines(lines),
    discounts: [
      ...(funded > 0n
        ? [
            {
              type: "sponsorship",
              sponsorName: "Government",
              amount: toDecimal(funded),
              approvedBy: policy.publishedBy,
            },
          ]
        : []),
      ...covered.map(({ sponsorship, sponsor, total: amount }) => ({
        type: sponsorship.billing === "discount_only" ? "scholarship" : "sponsorship",
        sponsorName: sponsor.name.en,
        sponsorshipId: sponsorship._id,
        amount: toDecimal(amount),
        approvedBy: sponsorship.decidedBy,
      })),
    ],
    totals: {
      subtotal: toDecimal(subtotal),
      discount: toDecimal(discount),
      total: toDecimal(total),
    },
    installments,
    issuedAt,
    issuedBy: ctx.userId,
    dueAt:
      installments.at(-1)?.dueAt ||
      new Date(
        issuedAt.getTime() + policy.registrationRules.paymentDueDays * DAY,
      ),
    replacesInvoiceId: input.replacesInvoiceId,
    createdBy: ctx.userId,
  });
  invoice.invoiceNumber = numberFor("INV", invoice._id, issuedAt);
  setPaid(invoice, 0n);
  await invoice.save({ session });

  const line = {
    studentId: student._id,
    enrollmentId: enrollment._id,
    academicTermId: input.academicTermId,
    currency: fee.currency,
    invoiceId: invoice._id,
  };
  await ledger.post(ctx, session, {
    ...line,
    entryType: "charge",
    direction: "debit",
    amount: subtotal,
  });
  if (discount > 0n) {
    await ledger.post(ctx, session, {
      ...line,
      entryType: "discount",
      direction: "credit",
      amount: discount,
    });
  }
  await logIssue(ctx, session, invoice);
  for (const part of covered) {
    if (part.sponsorship.billing !== "invoice_sponsor") continue;
    const own = await issueToSponsor(ctx, session, invoice, part);
    await reapply(ctx, session, own, released);
  }
  await reapply(ctx, session, invoice, released);
  await applyCredit(ctx, session, student._id, fee.currency);
  return StudentInvoiceModel.findById(invoice._id).session(session);
};

// Makes an issued invoice and its sponsors' parts invalid. Money already on it
// becomes credit of whoever paid it. Returns the sponsor money that was taken
// off, so that a replacement can use it.
const voidInSession = async (ctx, session, invoice, reason) => {
  if (!OPEN.includes(invoice.status) && invoice.status !== "paid") {
    throw conflict("not_issued", "Only an issued invoice can be voided.");
  }
  const payments = await PaymentModel.find({
    tenantId: ctx.tenantId,
    "allocations.invoiceId": invoice._id,
    status: "confirmed",
  }).session(session);
  const returned = [];
  for (const payment of payments) {
    const [released, kept] = [[], []];
    for (const allocation of payment.allocations) {
      (sameId(allocation.invoiceId, invoice._id) ? released : kept).push(allocation);
    }
    payment.allocations = kept;
    const amount = sum(released.map((allocation) => toCents(allocation.amount)));
    payment.unallocatedAmount = toDecimal(toCents(payment.unallocatedAmount) + amount);
    await payment.save({ session });
    if (!payment.studentId) {
      await ledger.reverseAll(
        ctx,
        session,
        { paymentId: payment._id, invoiceId: invoice._id, entryType: "payment" },
        reason,
      );
      returned.push({ paymentId: payment._id, sponsorId: invoice.sponsorId, amount });
    }
  }
  await ledger.reverseAll(
    ctx,
    session,
    { invoiceId: invoice._id, entryType: { $in: ["charge", "discount", "penalty"] } },
    reason,
  );
  setPaid(invoice, 0n);
  invoice.status = "voided";
  invoice.voidedAt = new Date();
  invoice.voidedBy = ctx.userId;
  invoice.voidReason = { en: reason };
  await invoice.save({ session });
  await audit(ctx, session, {
    action: "void_invoice",
    entityType: "StudentInvoiceModel",
    entityId: invoice._id,
    reason,
    details: {
      invoiceNumber: invoice.invoiceNumber,
      financialPolicyVersionId: invoice.financialPolicyVersionId,
      releasedPayments: payments.map((payment) => payment.paymentNumber),
    },
  });
  const parts = await StudentInvoiceModel.find({
    tenantId: ctx.tenantId,
    splitFromInvoiceId: invoice._id,
    status: { $ne: "voided" },
  }).session(session);
  for (const part of parts) {
    returned.push(...(await voidInSession(ctx, session, part, reason)));
  }
  return returned;
};

const voidInvoice = (ctx, id, body) => {
  const reason = readText(body?.reason, "reason");
  return inTransaction(async (session) => {
    const found = await loadOwned(ctx, "StudentInvoiceModel", id, session);
    if (!found.studentId) {
      throw invalid("no_student", "This invoice has no student account.");
    }
    if (found.sponsorId) {
      throw conflict(
        "sponsor_invoice",
        "End the sponsorship or void the student's invoice instead.",
      );
    }
    await lockStudent(ctx, found.studentId, session);
    const linked = await models.StudentServiceCostModel.exists({
      tenantId: ctx.tenantId,
      invoiceId: found._id,
      status: "posted",
    }).session(session);
    if (linked) {
      throw conflict("has_service_cost", "Reverse the service cost instead.");
    }
    await voidInSession(ctx, session, found, reason);
    await applyCredit(ctx, session, found.studentId, found.currency);
    return found;
  });
};

module.exports = {
  OPEN,
  issue,
  allocate,
  allocateSponsored,
  countedDebts,
  setPaid,
  applyCredit,
  voidInSession,
  voidInvoice,
};
