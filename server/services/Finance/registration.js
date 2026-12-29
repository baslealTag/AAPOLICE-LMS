const models = require("../../models");
const { toCents, toDecimal, percentOf, sum } = require("../../utils/money");
const {
  FinanceError,
  conflict,
  readText,
  loadOwned,
  inTransaction,
  lockStudent,
  audit,
  sameId,
} = require("./core");
const { findPolicy } = require("./versions");
const { countedDebts } = require("./invoices");
const { debtPolicyOf } = require("./costSharing");
const { usesCostSharing } = require("./costs");
const termCharges = require("./termCharges");

const { StudentInvoiceModel } = models;

const MESSAGES = {
  prior_balance: "The student has an unpaid balance from an earlier term.",
  cost_sharing_unpaid: "The cost-sharing debt must be paid before this term.",
  sponsorship_not_approved: "The student has no approved cost-sharing agreement.",
  active_hold: "An active hold blocks term registration.",
  not_invoiced: "The term has no invoice yet.",
  current_term_unpaid: "The required part of this term's invoice is not paid.",
};
// A waiver covers money only, never a missing agreement or an office's hold.
const WAIVABLE = ["prior_balance", "cost_sharing_unpaid", "current_term_unpaid"];

// The part of an invoice that is past its date today.
const overdueOf = (invoice, now) => {
  const due = invoice.installments.length
    ? sum(
        invoice.installments
          .filter((part) => part.dueAt < now)
          .map((part) => toCents(part.amount)),
      )
    : invoice.dueAt < now
      ? toCents(invoice.totals.total)
      : 0n;
  const open = due - toCents(invoice.totals.paid);
  return open > 0n ? open : 0n;
};

const priorBalanceOf = async (ctx, session, { registration, term, policy }) => {
  const rule = policy.registrationRules.priorBalance;
  if (rule === "ignore") return 0n;
  const invoices = await StudentInvoiceModel.find(
    countedDebts(ctx, policy, registration),
  ).session(session);
  const terms = await models.AcademicTermModel.find({
    _id: { $in: invoices.map((invoice) => invoice.academicTermId).filter(Boolean) },
    tenantId: ctx.tenantId,
  }).session(session);
  const startOf = new Map(terms.map((entry) => [String(entry._id), entry.startDate]));
  const now = new Date();
  // An invoice without a term belongs to the time it was issued.
  const earlier = invoices.filter(
    (invoice) =>
      !sameId(invoice.academicTermId, term._id) &&
      (rule === "overdue_only" ||
        (startOf.get(String(invoice.academicTermId)) || invoice.issuedAt) < term.startDate),
  );
  return sum(
    earlier.map((invoice) =>
      rule === "overdue_only" ? overdueOf(invoice, now) : toCents(invoice.totals.balance),
    ),
  );
};

const hasActiveHold = async (ctx, session, registration) => {
  const now = new Date();
  const holds = await models.StudentHoldModel.find({
    tenantId: ctx.tenantId,
    studentId: registration.studentId,
    status: "active",
    blockedServices: "term_registration",
    enrollmentId: { $in: [null, registration.enrollmentId] },
  }).session(session);
  const covers = (from, until) => (!from || from <= now) && (!until || until > now);
  return holds.some(
    (hold) =>
      covers(hold.effectiveFrom, hold.effectiveUntil) &&
      !hold.waivers.some(
        (waiver) =>
          waiver.services.includes("term_registration") &&
          covers(waiver.validFrom, waiver.validUntil),
      ),
  );
};

// Everything except this term's own payment.
const checkPast = async (ctx, session, registration) => {
  const enrollment = await loadOwned(
    ctx,
    "StudentProgramEnrollmentModel",
    registration.enrollmentId,
    session,
  );
  const term = await loadOwned(ctx, "AcademicTermModel", registration.academicTermId, session);
  const policy = await findPolicy(ctx, {
    enrollment,
    academicYearId: term.academicYearId,
    date: new Date(),
    onDate: term.startDate,
    session,
  });
  const rules = policy.registrationRules;
  const reasons = [];
  const priorBalance = await priorBalanceOf(ctx, session, {
    registration,
    term,
    policy,
  });
  if (priorBalance > toCents(rules.toleratedBalance)) reasons.push("prior_balance");

  const account = await models.StudentCostSharingAccountModel.findOne({
    tenantId: ctx.tenantId,
    enrollmentId: enrollment._id,
    status: { $ne: "cancelled" },
  }).session(session);
  if (
    rules.sponsorship === "approved_agreement" &&
    account?.agreement.status !== "approved"
  ) {
    reasons.push("sponsorship_not_approved");
  }
  const debtPolicy = await debtPolicyOf(ctx, session, account, policy);
  // A student who left cost sharing may have to clear that debt first.
  const payFirst =
    !usesCostSharing(policy) &&
    enrollment.financialPolicyChanges.some(
      (change) =>
        change.status === "approved" &&
        change.effectiveFrom <= term.startDate &&
        change.openDebt === "pay_first",
    );
  if (
    account &&
    (payFirst || debtPolicy.repaymentRules.requiredDuringStudy === "yes") &&
    toCents(account.totals.balance) > 0n
  ) {
    reasons.push("cost_sharing_unpaid");
  }
  if (await hasActiveHold(ctx, session, registration)) reasons.push("active_hold");
  return { policy, priorBalance, reasons };
};

// What must still be paid of this term's invoice before confirmation.
const currentTermDue = (policy, invoice) => {
  const rules = policy.registrationRules;
  if (rules.currentTermPayment === "not_required" || !invoice) return 0n;
  const total = toCents(invoice.totals.total);
  const firstPart = [...invoice.installments].sort((a, b) => a.sequence - b.sequence)[0];
  const required = {
    full: () => total,
    minimum_percent: () => percentOf(total, rules.currentTermMinimumPercent),
    first_installment: () => (firstPart ? toCents(firstPart.amount) : total),
  }[rules.currentTermPayment]();
  const due = required - toCents(invoice.totals.paid);
  return due > 0n ? due : 0n;
};

const answer = ({ policy, priorBalance, reasons, due = 0n, waived }) => ({
  outcome: !reasons.length ? "eligible" : waived ? "waived" : "blocked",
  financialPolicyVersionId: policy._id,
  priorBalance: toDecimal(priorBalance),
  currentTermDue: toDecimal(due),
  reasons,
});
const describe = (check) => ({
  ...check,
  messages: check.reasons.map((reason) => MESSAGES[reason]),
});

// Shows the answer without changing anything.
const checkEligibility = async (ctx, id) => {
  const registration = await loadOwned(ctx, "StudentTermRegistrationModel", id);
  const past = await checkPast(ctx, null, registration);
  const invoice = await StudentInvoiceModel.findOne({
    ...termCharges.bySource(ctx, registration),
    sponsorId: null,
    status: { $ne: "voided" },
  });
  const due = currentTermDue(past.policy, invoice);
  const reasons = [...past.reasons];
  if (due > 0n) reasons.push("current_term_unpaid");
  const mustPayFirst = past.policy.registrationRules.currentTermPayment !== "not_required";
  if (mustPayFirst && !invoice) reasons.push("not_invoiced");
  return describe(answer({ ...past, reasons, due }));
};

// Creates or updates the invoice and, after confirmation, the cost-sharing
// charges. Call it again after add/drop or a cancelled registration.
const updateCharges = (ctx, id) =>
  inTransaction(async (session) => {
    const registration = await loadOwned(ctx, "StudentTermRegistrationModel", id, session);
    const student = await lockStudent(ctx, registration.studentId, session);
    if (!["approved", "registered", "cancelled", "rejected"].includes(registration.status)) {
      throw conflict(
        "wrong_status",
        `A registration that is ${registration.status} cannot be charged.`,
      );
    }
    const result = await termCharges.sync(ctx, session, {
      registration,
      student,
      confirmed: registration.status === "registered",
    });
    if (registration.status === "registered") {
      registration.registeredCredits = result.credits;
      await registration.save({ session });
    }
    return {
      invoice: result.invoice,
      financialPolicyVersionId: result.policy._id,
      feeScheduleVersionId: result.fee._id,
    };
  });

// The financial gate of enrollment: approved -> registered, or blocked with
// reasons. The answer is saved both times. Course seats, prerequisites and
// StudentCourseRegistration records belong to the registration service.
const confirm = (ctx, id, body = {}) => {
  const waiverReason =
    body.waiverReason === undefined ? null : readText(body.waiverReason, "waiverReason");
  if (waiverReason && !ctx.permissions.has("waive_registration_payment")) {
    throw new FinanceError(403, "forbidden", "You may not waive a registration payment.");
  }
  return inTransaction(async (session) => {
    const registration = await loadOwned(ctx, "StudentTermRegistrationModel", id, session);
    const student = await lockStudent(ctx, registration.studentId, session);
    if (registration.status === "registered") {
      return { confirmed: true, registration, check: registration.financialCheck };
    }
    if (registration.status !== "approved" || registration.current !== "yes") {
      throw conflict("not_approved", "Only an approved registration can be confirmed.");
    }

    const past = await checkPast(ctx, session, registration);
    if (waiverReason && past.policy.registrationRules.waiverAllowed !== "yes") {
      throw conflict("waiver_not_allowed", "The financial policy allows no waiver.");
    }
    const canWaive = (reasons) =>
      Boolean(waiverReason) && reasons.every((reason) => WAIVABLE.includes(reason));

    let reasons = past.reasons;
    let due = 0n;
    let charges;
    if (!reasons.length || canWaive(reasons)) {
      charges = await termCharges.sync(ctx, session, {
        registration,
        student,
        confirmed: false,
      });
      due = currentTermDue(past.policy, charges.invoice);
      if (due > 0n) reasons = [...reasons, "current_term_unpaid"];
    }
    const check = answer({ ...past, reasons, due, waived: canWaive(reasons) });
    registration.financialCheck = {
      ...check,
      checkedAt: new Date(),
      waivedBy: check.outcome === "waived" ? ctx.userId : undefined,
      waiverReason: check.outcome === "waived" ? waiverReason : undefined,
    };
    const confirmed = check.outcome !== "blocked";
    if (confirmed) {
      await termCharges.sync(ctx, session, { registration, student, confirmed: true });
      const now = new Date();
      registration.status = "registered";
      registration.registeredAt = now;
      registration.registeredCredits = charges.credits;
      registration.finalization.finalizedAt = now;
      registration.finalization.finalizedBy = ctx.userId;
    }
    await registration.save({ session });
    await audit(ctx, session, {
      action: "confirm_term_registration",
      entityType: "StudentTermRegistrationModel",
      entityId: registration._id,
      outcome: confirmed ? "success" : "denied",
      reason: check.outcome === "waived" ? waiverReason : check.reasons.join(", "),
      details: {
        outcome: check.outcome,
        reasons: check.reasons,
        priorBalance: String(check.priorBalance),
        currentTermDue: String(check.currentTermDue),
        financialPolicyVersionId: past.policy._id,
        feeScheduleVersionId: charges?.fee._id,
      },
    });
    return {
      confirmed,
      registration,
      check: describe(check),
      invoiceId: charges?.invoice?._id,
    };
  });
};

module.exports = { checkEligibility, updateCharges, confirm };
