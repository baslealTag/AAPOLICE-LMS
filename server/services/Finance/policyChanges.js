const models = require("../../models");
const {
  FinanceError,
  conflict,
  readId,
  readText,
  readChoice,
  loadOwned,
  inTransaction,
  lockStudent,
  audit,
} = require("./core");
const { findPolicy } = require("./versions");

// Moves a student from one fee program to another, such as from cost sharing
// to normal payment. The change starts with a term, never inside one. Earlier
// terms, and the debt they made, stay as they are. The rules are those of the
// policy being left (changeRules); a request outside them is an exception.

const REQUEST = "FinancialPolicyChangeRequestModel";
const { FinancialPolicyChangeRequestModel } = models;
const DAY = 24 * 60 * 60 * 1000;

const logChange = (ctx, session, change, action, reason) =>
  audit(ctx, session, {
    action,
    entityType: REQUEST,
    entityId: change._id,
    reason,
    details: {
      enrollmentId: change.enrollmentId,
      fromPolicyCode: change.fromPolicyCode,
      toPolicyCode: change.toPolicyCode,
      academicTermId: change.academicTermId,
      brokenRules: change.brokenRules,
    },
  });

// Nothing of the term, or of a later one, may be charged or registered yet.
const checkUntouched = async (ctx, session, enrollmentId, term) => {
  const termIds = await models.AcademicTermModel.distinct("_id", {
    tenantId: ctx.tenantId,
    startDate: { $gte: term.startDate },
  }).session(session);
  const own = {
    tenantId: ctx.tenantId,
    enrollmentId,
    academicTermId: { $in: termIds },
  };
  const used =
    (await models.StudentTermRegistrationModel.exists({
      ...own,
      status: "registered",
    }).session(session)) ||
    (await models.StudentInvoiceModel.exists({
      ...own,
      financialPolicyVersionId: { $ne: null },
      status: { $ne: "voided" },
    }).session(session)) ||
    (await models.StudentServiceCostModel.exists({
      ...own,
      status: { $in: ["pending", "posted"] },
    }).session(session));
  if (used) {
    throw conflict(
      "term_already_charged",
      "The student is already charged or registered from this term. Choose the next one.",
    );
  }
};

const BROKEN = {
  change_not_allowed: "The student's financial policy allows no change.",
  target_not_allowed: "The student's financial policy allows no change to this policy.",
  only_at_new_year:
    "The policy allows a change only with the first term of an academic year.",
  too_late: "The last day to ask for a change with this term has passed.",
  different_open_debt: "The policy treats the open debt in another way.",
};

// The rules of the organization that the request does not follow.
const brokenRulesOf = async (ctx, session, { rules, term, toPolicyCode, requestedAt, openDebt }) => {
  const broken = [];
  if (rules.allowedAt === "not_allowed") broken.push("change_not_allowed");
  if (rules.allowedPolicyCodes.length && !rules.allowedPolicyCodes.includes(toPolicyCode)) {
    broken.push("target_not_allowed");
  }
  if (rules.allowedAt === "new_year") {
    const earlier = await models.AcademicTermModel.exists({
      tenantId: ctx.tenantId,
      academicYearId: term.academicYearId,
      startDate: { $lt: term.startDate },
    }).session(session);
    if (earlier) broken.push("only_at_new_year");
  }
  if (
    rules.requestDaysBefore != null &&
    requestedAt > new Date(term.startDate.getTime() - rules.requestDaysBefore * DAY)
  ) {
    broken.push("too_late");
  }
  if (openDebt && openDebt !== rules.openDebt) broken.push("different_open_debt");
  return broken;
};

// Checked when the change is asked for, and again when it is approved. An
// exception can pass the organization's rules, but none of the other checks.
const checkChange = async (ctx, session, { enrollment, term, exception, ...request }) => {
  const { toPolicyCode } = request;
  if (term.endDate <= new Date()) {
    throw conflict("term_ended", "The change must start with a term that has not ended.");
  }
  // The rules valid on the first day of the term, or today when it has begun.
  const lookup = {
    enrollment,
    academicYearId: term.academicYearId,
    date: new Date(Math.max(Date.now(), term.startDate)),
    onDate: term.startDate,
    session,
  };
  const from = await findPolicy(ctx, lookup);
  const rules = from.changeRules;
  const brokenRules = await brokenRulesOf(ctx, session, { ...request, rules, term });
  if (brokenRules.length && !exception) {
    throw conflict(brokenRules[0], BROKEN[brokenRules[0]], brokenRules);
  }
  if (brokenRules.length && rules.exceptionAllowed !== "yes") {
    throw conflict(
      "exception_not_allowed",
      "The student's financial policy allows no exception.",
      brokenRules,
    );
  }
  if (from.code === toPolicyCode) {
    throw conflict("same_policy", "The student already has this financial policy.");
  }
  await findPolicy(ctx, { ...lookup, code: toPolicyCode }); // Published, and fits the student.
  await checkUntouched(ctx, session, enrollment._id, term);
  return { from, rules, brokenRules };
};

const submitChange = (ctx, body) => {
  const enrollmentId = readId(body?.enrollmentId, "enrollmentId");
  const termId = readId(body.academicTermId, "academicTermId");
  const toPolicyCode = readText(body.policyCode, "policyCode").toLowerCase();
  const reason = readText(body.reason, "reason");
  const exception =
    body.exception !== undefined &&
    readChoice(body.exception, ["yes", "no"], "exception") === "yes";
  const openDebt =
    body.openDebt === undefined
      ? undefined
      : readChoice(body.openDebt, ["keep_as_debt", "pay_first"], "openDebt");
  return inTransaction(async (session) => {
    const enrollment = await loadOwned(
      ctx,
      "StudentProgramEnrollmentModel",
      enrollmentId,
      session,
    );
    await lockStudent(ctx, enrollment.studentId, session);
    if (["withdrawn", "completed", "cancelled", "transferred"].includes(enrollment.status)) {
      throw conflict("study_ended", "The student does not study in this program any more.");
    }
    const term = await loadOwned(ctx, "AcademicTermModel", termId, session);
    const other = await FinancialPolicyChangeRequestModel.exists({
      tenantId: ctx.tenantId,
      enrollmentId,
      $or: [
        { status: "submitted" },
        { status: "approved", effectiveFrom: { $gte: term.startDate } },
      ],
    }).session(session);
    if (other) {
      throw conflict("change_exists", "Another change is open or approved. Cancel it first.");
    }
    const requestedAt = new Date();
    const { from, rules, brokenRules } = await checkChange(ctx, session, {
      enrollment,
      term,
      exception,
      toPolicyCode,
      requestedAt,
      openDebt,
    });
    const [change] = await FinancialPolicyChangeRequestModel.create(
      [
        {
          tenantId: ctx.tenantId,
          studentId: enrollment.studentId,
          enrollmentId,
          fromPolicyCode: from.code,
          toPolicyCode,
          academicTermId: term._id,
          effectiveFrom: term.startDate,
          reason,
          exception: brokenRules.length ? "yes" : "no",
          brokenRules,
          openDebt: openDebt === rules.openDebt ? undefined : openDebt,
          requestedAt,
          requestedBy: ctx.userId,
          createdBy: ctx.userId,
        },
      ],
      { session },
    );
    await logChange(ctx, session, change, "submit_policy_change", reason);
    return change;
  });
};

const decideChange = (ctx, id, body) => {
  const decision = readChoice(body?.decision, ["approved", "rejected"], "decision");
  const note = body.note === undefined ? undefined : readText(body.note, "note");
  return inTransaction(async (session) => {
    const change = await loadOwned(ctx, REQUEST, id, session);
    await lockStudent(ctx, change.studentId, session);
    if (change.status !== "submitted") {
      throw conflict("already_decided", "Only a submitted change can be decided.");
    }
    if (decision === "approved") {
      const enrollment = await loadOwned(
        ctx,
        "StudentProgramEnrollmentModel",
        change.enrollmentId,
        session,
      );
      const term = await loadOwned(ctx, "AcademicTermModel", change.academicTermId, session);
      const exception = change.exception === "yes";
      const { from, rules, brokenRules } = await checkChange(ctx, session, {
        enrollment,
        term,
        exception,
        toPolicyCode: change.toPolicyCode,
        requestedAt: change.requestedAt,
        openDebt: change.openDebt,
      });
      if (
        (exception || rules.approval === "senior") &&
        !ctx.permissions.has("approve_senior_policy_changes")
      ) {
        throw new FinanceError(403, "forbidden", "This change needs a higher approver.");
      }
      change.set({
        fromPolicyCode: from.code,
        brokenRules,
        openDebt: change.openDebt || rules.openDebt,
        effectiveFrom: term.startDate, // The term may have moved.
      });
    }
    change.set({
      status: decision,
      decidedAt: new Date(),
      decidedBy: ctx.userId,
      decisionNote: note,
    });
    await change.save({ session });
    await logChange(ctx, session, change, `${decision}_policy_change`, note);
    return change;
  });
};

// Possible until the term is charged. After that, ask for a new change.
const cancelChange = (ctx, id, body) => {
  const reason = readText(body?.reason, "reason");
  return inTransaction(async (session) => {
    const change = await loadOwned(ctx, REQUEST, id, session);
    await lockStudent(ctx, change.studentId, session);
    if (!["submitted", "approved"].includes(change.status)) {
      throw conflict("already_closed", "This change is already closed.");
    }
    if (change.status === "approved") {
      const term = await loadOwned(ctx, "AcademicTermModel", change.academicTermId, session);
      await checkUntouched(ctx, session, change.enrollmentId, term);
    }
    change.set({
      status: "cancelled",
      decidedAt: new Date(),
      decidedBy: ctx.userId,
      decisionNote: reason,
    });
    await change.save({ session });
    await logChange(ctx, session, change, "cancel_policy_change", reason);
    return change;
  });
};

module.exports = { submitChange, decideChange, cancelChange };
