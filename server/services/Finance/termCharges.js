const models = require("../../models");
const { toCents, times, divide, sum } = require("../../utils/money");
const { conflict } = require("./core");
const { findPolicy, findFeeSchedule } = require("./versions");
const invoices = require("./invoices");
const costs = require("./costs");
const { coverageOf } = require("./coverage");

const { StudentInvoiceModel, StudentServiceCostModel } = models;

// Fees billed with a term registration. Housing and meals are charged by the
// month; documents, penalties and the like by their own request.
const TERM_CATEGORIES = [
  "tuition",
  "registration",
  "laboratory",
  "examination",
  "other",
];
const REASON = "The course load or sponsorship of the term changed.";

const sourceOf = (registration) => ({
  subjectType: "StudentTermRegistrationModel",
  subjectId: registration._id,
});
const bySource = (ctx, registration) => ({
  tenantId: ctx.tenantId,
  "source.subjectType": "StudentTermRegistrationModel",
  "source.subjectId": registration._id,
});

// The courses to charge: the enrolled ones, or before enrollment the approved
// customized selection, or the courses planned for the class group.
const loadOf = async (ctx, session, registration) => {
  const enrolled = await models.StudentCourseRegistrationModel.find({
    tenantId: ctx.tenantId,
    studentId: registration.studentId,
    "creditApplications.termRegistrationId": registration._id,
    status: { $in: ["enrolled", "withdrawn", "completed"] },
  }).session(session);
  if (enrolled.length) {
    return enrolled.map((course) => ({
      credits:
        course.creditApplications.find(
          (entry) => String(entry.termRegistrationId) === String(registration._id),
        ).credits || 0,
      repeated: course.attemptNumber > 1,
    }));
  }

  const selection = await models.CourseSelectionRequestModel.findOne({
    tenantId: ctx.tenantId,
    termRegistrationId: registration._id,
    requestType: "custom",
    status: { $in: ["approved", "applied"] },
  })
    .sort({ attemptNumber: -1 })
    .session(session);
  let planned = [];
  if (selection) {
    const offerings = await models.CourseOfferingModel.find({
      _id: { $in: selection.resultingLoad.map((entry) => entry.courseOfferingId) },
      tenantId: ctx.tenantId,
    }).session(session);
    planned = selection.resultingLoad.map((entry) => ({
      credits: entry.credits || 0,
      courseId: offerings.find(
        (offering) => String(offering._id) === String(entry.courseOfferingId),
      )?.courseId,
    }));
  } else if (registration.classGroupId && registration.curriculumVersionId) {
    const curriculum = await models.CurriculumVersionModel.findOne({
      _id: registration.curriculumVersionId,
      tenantId: ctx.tenantId,
    }).session(session);
    const offerings = await models.CourseOfferingModel.find({
      tenantId: ctx.tenantId,
      academicTermId: registration.academicTermId,
      classGroupIds: registration.classGroupId,
      status: { $in: ["open", "in_progress"] },
    }).session(session);
    planned = offerings.flatMap((offering) => {
      const link = offering.curriculumRequirements.find(
        (entry) => String(entry.curriculumVersionId) === String(curriculum?._id),
      );
      const requirement = link && curriculum.requirements.id(link.requirementId);
      return requirement
        ? [{ credits: requirement.credits || 0, courseId: offering.courseId }]
        : [];
    });
  }
  if (!planned.length) {
    throw conflict("no_course_load", "The registration has no courses to charge.");
  }
  const taken = await models.StudentCourseRegistrationModel.distinct("courseId", {
    tenantId: ctx.tenantId,
    studentId: registration.studentId,
    courseId: { $in: planned.map((entry) => entry.courseId).filter(Boolean) },
    status: { $in: ["completed", "withdrawn"] },
  }).session(session);
  const repeatedIds = new Set(taken.map(String));
  return planned.map((entry) => ({
    credits: entry.credits,
    repeated: repeatedIds.has(String(entry.courseId)),
  }));
};

// Yearly and one-time fees are charged with the first registration only.
const alreadyCharged = async (ctx, session, { registration, term, item }) => {
  if (!["per_year", "one_time"].includes(item.chargeBasis)) return false;
  const shared = { tenantId: ctx.tenantId, enrollmentId: registration.enrollmentId };
  if (item.chargeBasis === "per_year") {
    shared.academicTermId = {
      $in: await models.AcademicTermModel.distinct("_id", {
        tenantId: ctx.tenantId,
        academicYearId: term.academicYearId,
      }).session(session),
    };
  }
  const match = { category: item.category, chargeBasis: item.chargeBasis };
  const invoiced = await StudentInvoiceModel.exists({
    ...shared,
    status: { $ne: "voided" },
    "source.subjectId": { $ne: registration._id },
    lines: { $elemMatch: match },
  }).session(session);
  if (invoiced) return true;
  return Boolean(
    await StudentServiceCostModel.exists({
      ...shared,
      ...match,
      status: "posted",
      "source.subjectId": { $ne: registration._id },
    }).session(session),
  );
};

// Quantity and price lines for one fee item. Repeated courses get their own
// line: they can have another price, and a sponsor may not pay for them.
const linesFor = (item, load) => {
  const line = (quantity, price, repeated = false) => {
    const unitAmount = toCents(price);
    return {
      feeItemId: item._id,
      category: item.category,
      chargeBasis: item.chargeBasis,
      description: item.name,
      quantity,
      unitAmount,
      amount: times(unitAmount, quantity),
      repeated,
    };
  };
  if (["per_term", "per_year", "one_time"].includes(item.chargeBasis)) {
    return [line(1, item.amount)];
  }
  const amountOf = (courses) =>
    item.chargeBasis === "per_course"
      ? courses.length
      : // Rounded only to remove binary noise such as 0.1 + 0.2.
        Number(courses.reduce((total, entry) => total + entry.credits, 0).toFixed(4));
  const normal = load.filter((entry) => !entry.repeated);
  const repeated = load.filter((entry) => entry.repeated);
  return [
    line(amountOf(normal), item.amount),
    line(amountOf(repeated), item.repeatAmount ?? item.amount, true),
  ].filter((entry) => entry.quantity > 0);
};

// Shares the student's part of an item between its lines, to the cent.
const withOwed = (lines, full, owed) => {
  let left = owed;
  return lines.map((line, index) => {
    const part =
      index === lines.length - 1 ? left : divide(line.amount * owed, full);
    left -= part;
    return { ...line, owed: part };
  });
};

const coverageText = (parts) => parts.map((part) => part.join("|")).sort().join(";");
const fingerprint = (lines) =>
  lines
    .map((line) =>
      [line.feeItemId, line.quantity, toCentsOf(line.unitAmount)].join("|"),
    )
    .sort()
    .join(";");
const toCentsOf = (value) => (typeof value === "bigint" ? value : toCents(value));

// Brings the charges of one term registration up to date. Repeating it changes
// nothing; a changed course load replaces the old invoice and costs. Before
// confirmation only the invoice exists, because a cost-sharing debt starts
// when the student is really registered.
const sync = async (ctx, session, { registration, student, confirmed }) => {
  const enrollment = await models.StudentProgramEnrollmentModel.findOne({
    _id: registration.enrollmentId,
    tenantId: ctx.tenantId,
  }).session(session);
  const term = await models.AcademicTermModel.findOne({
    _id: registration.academicTermId,
    tenantId: ctx.tenantId,
  }).session(session);
  const oldInvoice = await StudentInvoiceModel.findOne({
    ...bySource(ctx, registration),
    sponsorId: null,
    status: { $ne: "voided" },
  }).session(session);
  const oldCosts = await StudentServiceCostModel.find({
    ...bySource(ctx, registration),
    status: "posted",
  }).session(session);

  // A term keeps the rules and prices it was first charged with.
  const first = oldInvoice || oldCosts[0];
  const lookup = { enrollment, academicYearId: term.academicYearId, date: new Date(), onDate: term.startDate, session };
  const policy = first?.financialPolicyVersionId
    ? await models.FinancialPolicyVersionModel.findById(first.financialPolicyVersionId).session(session)
    : await findPolicy(ctx, lookup);
  const fee = first
    ? await models.FeeScheduleVersionModel.findById(first.feeScheduleVersionId).session(session)
    : await findFeeSchedule(ctx, { ...lookup, policy });

  const removed = ["cancelled", "rejected"].includes(registration.status);
  const load = removed ? [] : await loadOf(ctx, session, registration);
  const credits = load.reduce((total, entry) => total + entry.credits, 0);

  const payNow = [];
  const wanted = [];
  for (const item of removed ? [] : fee.items) {
    if (
      item.mandatory !== "yes" ||
      !TERM_CATEGORIES.includes(item.category) ||
      ["per_month", "per_request"].includes(item.chargeBasis) ||
      (await alreadyCharged(ctx, session, { registration, term, item }))
    ) {
      continue;
    }
    const lines = linesFor(item, load);
    const full = sum(lines.map((line) => line.amount));
    if (full === 0n) continue;
    const parts = costs.split(policy, item.category, full, credits);
    if (parts.treatment === "pay_now") {
      payNow.push(...withOwed(lines, full, parts.owed));
    }
    if (parts.treatment !== "pay_now" || parts.funded > 0n) {
      wanted.push({
        item,
        full,
        parts,
        quantity: lines.reduce((total, line) => total + line.quantity, 0),
      });
    }
  }

  // Invoice.
  let invoice = oldInvoice;
  const covered = await coverageOf(ctx, session, {
    enrollment,
    academicTermId: term._id,
    currency: fee.currency,
    lines: payNow,
    exceptSourceId: registration._id,
  });
  const oldCoverage = (oldInvoice?.discounts || [])
    .filter((entry) => entry.sponsorshipId)
    .map((entry) => [entry.sponsorshipId, toCents(entry.amount)]);
  const newCoverage = covered.map((part) => [part.sponsorship._id, part.total]);
  const invoiceChanged =
    fingerprint(payNow) !== fingerprint(oldInvoice ? oldInvoice.lines : []) ||
    coverageText(newCoverage) !== coverageText(oldCoverage);
  if (invoiceChanged) {
    const released = oldInvoice
      ? await invoices.voidInSession(ctx, session, oldInvoice, REASON)
      : [];
    const issued = await StudentInvoiceModel.countDocuments({
      ...bySource(ctx, registration),
      sponsorId: null,
    }).session(session);
    invoice = payNow.length
      ? await invoices.issue(ctx, session, {
          student,
          enrollment,
          policy,
          fee,
          academicTermId: term._id,
          source: sourceOf(registration),
          idempotencyKey: `term:${registration._id}:${issued + 1}`,
          lines: payNow,
          covered,
          released,
          replacesInvoiceId: oldInvoice?._id,
        })
      : null;
    if (oldInvoice && !payNow.length) {
      await invoices.applyCredit(ctx, session, student._id, oldInvoice.currency);
    }
  }

  // Service costs: government-funded parts and cost-sharing debts.
  if (confirmed || removed) {
    const keyOf = (entry) => `term:${term._id}:${entry.item._id}`;
    for (const cost of oldCosts) {
      const same = wanted.find(
        (entry) =>
          keyOf(entry) === cost.periodKey &&
          entry.full === toCents(cost.fullCost) &&
          entry.parts.owed === toCents(cost.studentObligation) &&
          !(entry.parts.treatment === "pay_now" && invoiceChanged),
      );
      if (same) same.done = true;
      else await costs.reverse(ctx, session, cost, REASON);
    }
    for (const entry of wanted.filter((item) => !item.done)) {
      await costs.record(ctx, session, {
        ...entry,
        student,
        enrollment,
        policy,
        fee,
        category: entry.item.category,
        academicTermId: term._id,
        periodStart: term.startDate,
        periodEnd: term.endDate,
        periodKey: keyOf(entry),
        source: sourceOf(registration),
        invoiceId: entry.parts.treatment === "pay_now" ? invoice._id : undefined,
      });
    }
  }
  return { policy, fee, invoice, credits };
};

module.exports = { sync, bySource };
