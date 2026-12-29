const mongoose = require("mongoose");
const models = require("../../models");
const { toCents, toDecimal, percentOf } = require("../../utils/money");
const { invalid, conflict } = require("./core");
const ledger = require("./ledger");
const invoices = require("./invoices");

const { StudentServiceCostModel, StudentCostSharingAccountModel } = models;

const DEFAULT_RULE = {
  treatment: "pay_now",
  studentSharePercent: 100,
  loadBands: [],
};
const ruleFor = (policy, category) =>
  policy.chargeRules.find((rule) => rule.category === category);

// Splits a cost into the government's part and the student's part.
const split = (policy, category, full, credits = 0) => {
  const rule = ruleFor(policy, category) || DEFAULT_RULE;
  let owed = 0n;
  if (rule.treatment !== "government_funded") {
    owed = percentOf(full, rule.studentSharePercent);
    const band = [...rule.loadBands]
      .sort((a, b) => b.minimumCredits - a.minimumCredits)
      .find((entry) => entry.minimumCredits <= credits);
    if (band) owed = percentOf(owed, band.percentOfShare);
  }
  return { treatment: rule.treatment, owed, funded: full - owed };
};

const usesCostSharing = (policy) =>
  policy.chargeRules.some((rule) => rule.treatment === "cost_sharing");

// The account that carries this enrollment's debt, opened when it is missing.
const accountFor = async (ctx, session, enrollment, policy, currency) => {
  if (!usesCostSharing(policy)) return null;
  const filter = { tenantId: ctx.tenantId, enrollmentId: enrollment._id };
  let account = await StudentCostSharingAccountModel.findOne(filter).session(session);
  if (!account) {
    [account] = await StudentCostSharingAccountModel.create(
      [
        {
          ...filter,
          studentId: enrollment.studentId,
          financialPolicyVersionId: policy._id,
          currency,
          createdBy: ctx.userId,
        },
      ],
      { session },
    );
  }
  if (account.status === "cancelled") {
    throw conflict("account_cancelled", "The cost-sharing account is cancelled.");
  }
  if (account.currency !== currency) {
    throw invalid("currency_mismatch", "The price list uses another currency.");
  }
  return account;
};

// Makes a cost count: adds the student's part to the cost-sharing debt.
const post = async (ctx, session, cost) => {
  cost.status = "posted";
  cost.postedAt = new Date();
  cost.postedBy = ctx.userId;
  await cost.save({ session });
  if (!cost.costSharingAccountId) return;
  const amount = toCents(cost.studentObligation);
  if (cost.treatment === "cost_sharing" && amount > 0n) {
    await ledger.post(ctx, session, {
      studentId: cost.studentId,
      enrollmentId: cost.enrollmentId,
      academicTermId: cost.academicTermId,
      costSharingAccountId: cost.costSharingAccountId,
      serviceCostId: cost._id,
      currency: cost.currency,
      entryType: "charge",
      direction: "debit",
      amount,
    });
  }
  await ledger.refreshAccount(ctx, session, cost.costSharingAccountId);
};

// Records one service or term cost. A pay_now part that has no invoice yet
// gets its own invoice.
const record = async (ctx, session, input) => {
  const { student, enrollment, policy, fee, item, full, parts, pending } = input;
  const account = await accountFor(ctx, session, enrollment, policy, fee.currency);
  const cost = new StudentServiceCostModel({
    _id: new mongoose.Types.ObjectId(),
    tenantId: ctx.tenantId,
    studentId: enrollment.studentId,
    enrollmentId: enrollment._id,
    academicTermId: input.academicTermId,
    category: input.category,
    deliveryMode: input.deliveryMode,
    periodStart: input.periodStart,
    periodEnd: input.periodEnd,
    periodKey: input.periodKey,
    quantity: input.quantity,
    unitAmount: item.amount,
    fullCost: toDecimal(full),
    governmentFunded: toDecimal(parts.funded),
    studentObligation: toDecimal(parts.owed),
    currency: fee.currency,
    treatment: parts.treatment,
    financialPolicyVersionId: policy._id,
    feeScheduleVersionId: fee._id,
    feeItemId: item._id,
    chargeBasis: item.chargeBasis,
    costSharingAccountId: parts.treatment === "pay_now" ? undefined : account?._id,
    invoiceId: input.invoiceId,
    source: input.source,
    status: "pending",
    createdBy: ctx.userId,
  });
  if (parts.treatment === "pay_now" && !cost.invoiceId && parts.owed > 0n) {
    const invoice = await invoices.issue(ctx, session, {
      student,
      enrollment,
      policy,
      fee,
      academicTermId: input.academicTermId,
      source: { subjectType: "StudentServiceCostModel", subjectId: cost._id },
      idempotencyKey: `service-cost:${cost._id}`,
      lines: [
        {
          feeItemId: item._id,
          category: item.category,
          chargeBasis: item.chargeBasis,
          description: item.name,
          quantity: 1,
          unitAmount: full,
          amount: full,
          owed: parts.owed,
        },
      ],
    });
    cost.invoiceId = invoice._id;
  }
  if (pending) await cost.save({ session });
  else await post(ctx, session, cost);
  return cost;
};

// Takes a posted cost back with opposite ledger lines.
const reverse = async (ctx, session, cost, reason) => {
  if (cost.status !== "posted") {
    throw conflict("not_posted", "Only a posted cost can be reversed.");
  }
  cost.status = "reversed";
  cost.reversedAt = new Date();
  cost.reversedBy = ctx.userId;
  cost.reversalReason = reason;
  await cost.save({ session });
  const charge = await models.StudentAccountTransactionModel.findOne({
    tenantId: ctx.tenantId,
    serviceCostId: cost._id,
    entryType: "charge",
  }).session(session);
  if (charge) await ledger.reverse(ctx, session, charge, reason);
  if (cost.costSharingAccountId) {
    await ledger.refreshAccount(ctx, session, cost.costSharingAccountId);
  }
};

module.exports = { ruleFor, split, usesCostSharing, accountFor, record, post, reverse };
