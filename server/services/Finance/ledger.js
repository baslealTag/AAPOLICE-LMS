const models = require("../../models");
const { toCents, toDecimal, sum } = require("../../utils/money");
const { conflict } = require("./core");

const { StudentAccountTransactionModel: Ledger } = models;

// One student has an ordinary balance (invoices and payments), one balance for
// each cost-sharing account, and one for each sponsor: what that sponsor owes
// for this student.
const balanceOf = async (ctx, { studentId, currency, costSharingAccountId = null, sponsorId = null }, session) => {
  const last = await Ledger.findOne({
    tenantId: ctx.tenantId,
    studentId,
    currency,
    costSharingAccountId,
    sponsorId,
  })
    .sort({ sequence: -1 })
    .session(session || null);
  return last ? toCents(last.balanceAfter) : 0n;
};

// Adds one line. The caller has already locked the student.
const post = async (ctx, session, line) => {
  const { amount, direction, studentId, currency } = line;
  const costSharingAccountId = line.costSharingAccountId || null;
  const sponsorId = line.sponsorId || null;
  const last = await Ledger.findOne({ tenantId: ctx.tenantId, studentId, currency })
    .sort({ sequence: -1 })
    .session(session);
  const before = await balanceOf(
    ctx,
    { studentId, currency, costSharingAccountId, sponsorId },
    session,
  );
  const [entry] = await Ledger.create(
    [
      {
        ...line,
        costSharingAccountId,
        sponsorId,
        tenantId: ctx.tenantId,
        sequence: (last?.sequence || 0) + 1,
        amount: toDecimal(amount),
        balanceAfter: toDecimal(
          direction === "debit" ? before + amount : before - amount,
        ),
        postedBy: ctx.userId,
        createdBy: ctx.userId,
      },
    ],
    { session },
  );
  return entry;
};

// Cancels a line with an opposite one. The unique index on
// reversesTransactionId also refuses a second reversal.
const reverse = async (ctx, session, entry, reason) => {
  const done = await Ledger.exists({
    tenantId: ctx.tenantId,
    reversesTransactionId: entry._id,
  }).session(session);
  if (done) throw conflict("already_reversed", "This entry is already reversed.");
  return post(ctx, session, {
    studentId: entry.studentId,
    enrollmentId: entry.enrollmentId,
    academicTermId: entry.academicTermId,
    costSharingAccountId: entry.costSharingAccountId,
    sponsorId: entry.sponsorId,
    serviceCostId: entry.serviceCostId,
    invoiceId: entry.invoiceId,
    paymentId: entry.paymentId,
    currency: entry.currency,
    entryType: "reversal",
    direction: entry.direction === "debit" ? "credit" : "debit",
    amount: toCents(entry.amount),
    reversesTransactionId: entry._id,
    reason,
  });
};

// Cancels every line that matches and is not cancelled yet.
const reverseAll = async (ctx, session, filter, reason) => {
  const entries = await Ledger.find({ ...filter, tenantId: ctx.tenantId })
    .sort({ sequence: 1 })
    .session(session);
  const done = await Ledger.distinct("reversesTransactionId", {
    tenantId: ctx.tenantId,
    reversesTransactionId: { $in: entries.map((entry) => entry._id) },
  }).session(session);
  const closed = new Set(done.map(String));
  for (const entry of entries) {
    if (!closed.has(String(entry._id))) await reverse(ctx, session, entry, reason);
  }
};

// Recalculates the totals shown on a cost-sharing account from its ledger
// lines and service costs, and moves its status between due and settled.
const refreshAccount = async (ctx, session, accountId) => {
  const account = await models.StudentCostSharingAccountModel.findOne({
    _id: accountId,
    tenantId: ctx.tenantId,
  }).session(session);
  const lines = await Ledger.find({
    tenantId: ctx.tenantId,
    costSharingAccountId: accountId,
  }).session(session);
  const costs = await models.StudentServiceCostModel.find({
    tenantId: ctx.tenantId,
    costSharingAccountId: accountId,
    status: "posted",
  }).session(session);

  const reversed = new Set(
    lines.filter((line) => line.reversesTransactionId).map((line) => String(line.reversesTransactionId)),
  );
  const live = lines.filter(
    (line) => line.entryType !== "reversal" && !reversed.has(String(line._id)),
  );
  // Net amount that raised the debt; credits count as negative.
  const net = (type) =>
    sum(
      live
        .filter((line) => line.entryType === type)
        .map((line) => toCents(line.amount) * (line.direction === "debit" ? 1n : -1n)),
    );
  const costTotal = (field) => sum(costs.map((cost) => toCents(cost[field])));
  const balance = await balanceOf(
    ctx,
    {
      studentId: account.studentId,
      currency: account.currency,
      costSharingAccountId: account._id,
    },
    session,
  );
  if (balance < 0n) {
    throw conflict(
      "balance_below_zero",
      "The change would leave the cost-sharing account below 0.",
    );
  }
  account.totals = {
    serviceCost: toDecimal(costTotal("fullCost")),
    governmentFunded: toDecimal(costTotal("governmentFunded")),
    opening: toDecimal(net("opening_balance")),
    studentObligation: toDecimal(net("charge")),
    repaid: toDecimal(-net("payment")),
    waived: toDecimal(-net("waiver")),
    adjusted: toDecimal(net("adjustment")),
    balance: toDecimal(balance),
  };
  if (["due", "settled"].includes(account.status)) {
    account.status = balance === 0n ? "settled" : "due";
    if (balance !== 0n) account.settledAt = undefined;
    else account.settledAt ||= new Date();
  }
  await account.save({ session });
  return account;
};

module.exports = { post, reverse, reverseAll, balanceOf, refreshAccount };
