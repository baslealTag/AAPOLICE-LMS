const models = require("../../models");
const { toCents, toText } = require("../../utils/money");
const {
  invalid,
  conflict,
  readId,
  readText,
  readChoice,
  readDate,
  readAmount,
  loadOwned,
  inTransaction,
  lockStudent,
  audit,
} = require("./core");
const { findPolicy, publishedAt } = require("./versions");
const ledger = require("./ledger");
const costs = require("./costs");
const invoices = require("./invoices");

const { StudentAccountTransactionModel, StudentAllowancePaymentModel } = models;
const ENTRY_TYPES = ["waiver", "adjustment", "opening_balance"];
const ACCOUNT = "StudentCostSharingAccountModel";

const logAccount = (ctx, session, account, action, reason, details = {}) =>
  audit(ctx, session, {
    action,
    entityType: ACCOUNT,
    entityId: account._id,
    reason,
    details: {
      ...details,
      balance: String(account.totals.balance),
      financialPolicyVersionId: account.financialPolicyVersionId,
    },
  });

// The rules for the cost-sharing debt. A student who left cost sharing keeps
// the rules of the policy the debt was made under, in its newest version.
const debtPolicyOf = async (ctx, session, account, policy) => {
  if (!account || costs.usesCostSharing(policy)) return policy;
  const first = await models.FinancialPolicyVersionModel.findById(
    account.financialPolicyVersionId,
  ).session(session);
  const newest = await models.FinancialPolicyVersionModel.findOne({
    ...publishedAt(ctx, new Date()),
    code: first.code,
  })
    .sort({ version: -1 })
    .session(session);
  return newest || first;
};

// Saves the student's signed agreement; an office then approves it.
const submitAgreement = (ctx, body) => {
  const enrollmentId = readId(body?.enrollmentId, "enrollmentId");
  const signedAt = readDate(body.signedAt, "signedAt");
  const documentPath = readText(body.documentPath, "documentPath");
  return inTransaction(async (session) => {
    const enrollment = await loadOwned(
      ctx,
      "StudentProgramEnrollmentModel",
      enrollmentId,
      session,
    );
    await lockStudent(ctx, enrollment.studentId, session);
    const term = body.academicTermId
      ? await loadOwned(ctx, "AcademicTermModel", body.academicTermId, session)
      : null;
    const policy = await findPolicy(ctx, {
      enrollment,
      academicYearId: term?.academicYearId,
      date: new Date(),
      onDate: term?.startDate,
      session,
    });
    const account = await costs.accountFor(ctx, session, enrollment, policy, "ETB");
    if (!account) {
      throw conflict("no_cost_sharing", "The student's financial policy has no cost sharing.");
    }
    if (account.agreement.status === "approved") {
      throw conflict("already_approved", "The agreement is already approved.");
    }
    account.agreement = { status: "pending", signedAt, documentPath };
    await account.save({ session });
    await logAccount(ctx, session, account, "submit_cost_sharing_agreement");
    return account;
  });
};

const decideAgreement = (ctx, id, body) => {
  const decision = readChoice(body?.decision, ["approved", "rejected"], "decision");
  const note = body.note === undefined ? undefined : readText(body.note, "note");
  return inTransaction(async (session) => {
    const account = await loadOwned(ctx, ACCOUNT, id, session);
    if (account.agreement.status !== "pending" || !account.agreement.signedAt) {
      throw conflict("nothing_to_decide", "There is no signed agreement to decide.");
    }
    account.agreement.status = decision;
    account.agreement.decidedAt = new Date();
    account.agreement.decidedBy = ctx.userId;
    account.agreement.note = note;
    await account.save({ session });
    await logAccount(ctx, session, account, `${decision}_cost_sharing_agreement`, note);
    return account;
  });
};

// Study has ended: the balance becomes due, or the account is settled.
const end = async (ctx, session, account, endReason, endedAt) => {
  const policy = await models.FinancialPolicyVersionModel.findById(
    account.financialPolicyVersionId,
  ).session(session);
  const dueAt = new Date(endedAt);
  dueAt.setUTCMonth(dueAt.getUTCMonth() + policy.repaymentRules.graceMonths);
  account.set({ status: "due", endReason, endedAt, dueAt });
  await account.save({ session });
  const updated = await ledger.refreshAccount(ctx, session, account._id);
  await logAccount(ctx, session, updated, "end_cost_sharing_study", endReason);
  return updated;
};

const endStudy = (ctx, id, body) => {
  const reasons = models[ACCOUNT].schema.path("endReason").enumValues;
  const endReason = readChoice(body?.endReason, reasons, "endReason");
  const endedAt = readDate(body.endedAt, "endedAt");
  return inTransaction(async (session) => {
    const account = await loadOwned(ctx, ACCOUNT, id, session);
    await lockStudent(ctx, account.studentId, session);
    if (account.status !== "accruing") {
      throw conflict("already_ended", "This account is not accruing any more.");
    }
    return end(ctx, session, account, endReason, endedAt);
  });
};

// A waiver lowers the debt; an adjustment corrects it either way. An opening
// balance brings in, once, a debt from the records used before this system.
const addEntry = async (ctx, id, body, key) => {
  const idempotencyKey = `entry:${readText(key, "The Idempotency-Key header")}`;
  const entryType = readChoice(body?.entryType, ENTRY_TYPES, "entryType");
  const direction =
    { waiver: "credit", opening_balance: "debit" }[entryType] ||
    readChoice(body.direction, ["debit", "credit"], "direction");
  const amount = readAmount(body.amount);
  const reason = readText(body.reason, "reason");
  return inTransaction(async (session) => {
    const account = await loadOwned(ctx, ACCOUNT, id, session);
    await lockStudent(ctx, account.studentId, session);
    const existing = await StudentAccountTransactionModel.findOne({
      tenantId: ctx.tenantId,
      idempotencyKey,
    }).session(session);
    if (existing) {
      const same =
        String(existing.costSharingAccountId) === String(account._id) &&
        existing.entryType === entryType &&
        existing.direction === direction &&
        toCents(existing.amount) === amount;
      if (same) return existing;
      throw conflict(
        "idempotency_key_reused",
        "This Idempotency-Key was used for a different entry.",
      );
    }
    if (entryType === "opening_balance" && toCents(account.totals.opening || 0) > 0n) {
      throw conflict("opening_balance_exists", "This account already has an opening balance.");
    }
    if (direction === "credit" && amount > toCents(account.totals.balance)) {
      throw conflict("above_balance", "The amount is more than the debt.");
    }
    const entry = await ledger.post(ctx, session, {
      studentId: account.studentId,
      enrollmentId: account.enrollmentId,
      costSharingAccountId: account._id,
      currency: account.currency,
      entryType,
      direction,
      amount,
      reason,
      idempotencyKey,
    });
    const updated = await ledger.refreshAccount(ctx, session, account._id);
    await logAccount(ctx, session, updated, `post_${entryType}`, reason, {
      direction,
      amount: toText(amount),
    });
    return entry;
  });
};

const reverseEntry = (ctx, entryId, body) => {
  const reason = readText(body?.reason, "reason");
  return inTransaction(async (session) => {
    const entry = await loadOwned(ctx, "StudentAccountTransactionModel", entryId, session);
    if (!ENTRY_TYPES.includes(entry.entryType) || !entry.costSharingAccountId) {
      throw invalid(
        "wrong_entry",
        "Only a waiver, adjustment or opening balance is reversed here. Reverse the payment, cost or invoice itself.",
      );
    }
    await lockStudent(ctx, entry.studentId, session);
    const reversal = await ledger.reverse(ctx, session, entry, reason);
    const account = await ledger.refreshAccount(ctx, session, entry.costSharingAccountId);
    await logAccount(ctx, session, account, `reverse_${entry.entryType}`, reason, {
      amount: String(entry.amount),
    });
    return reversal;
  });
};

const reverseCost = (ctx, id, body) => {
  const reason = readText(body?.reason, "reason");
  return inTransaction(async (session) => {
    const cost = await loadOwned(ctx, "StudentServiceCostModel", id, session);
    await lockStudent(ctx, cost.studentId, session);
    if (cost.source?.subjectType === "StudentTermRegistrationModel") {
      throw conflict(
        "follows_registration",
        "Term costs follow the registration. Update its charges instead.",
      );
    }
    await costs.reverse(ctx, session, cost, reason);
    if (cost.deliveryMode === "cash") {
      const allowance = await StudentAllowancePaymentModel.findOne({
        tenantId: ctx.tenantId,
        serviceCostId: cost._id,
      }).session(session);
      allowance.status = "returned";
      allowance.statusReason = reason;
      await allowance.save({ session });
    }
    if (cost.invoiceId) {
      const invoice = await loadOwned(ctx, "StudentInvoiceModel", cost.invoiceId, session);
      await invoices.voidInSession(ctx, session, invoice, reason);
      await invoices.applyCredit(ctx, session, cost.studentId, cost.currency);
    }
    await audit(ctx, session, {
      action: "reverse_service_cost",
      entityType: "StudentServiceCostModel",
      entityId: cost._id,
      reason,
      details: {
        period: cost.periodKey,
        financialPolicyVersionId: cost.financialPolicyVersionId,
      },
    });
    return cost;
  });
};

module.exports = {
  debtPolicyOf,
  submitAgreement,
  decideAgreement,
  end,
  endStudy,
  addEntry,
  reverseEntry,
  reverseCost,
};
