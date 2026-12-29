const models = require("../../models");
const {
  conflict,
  notFound,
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
// terms, and the debt they made, stay as they are.

const ENROLLMENT = "StudentProgramEnrollmentModel";

const logChange = (ctx, session, enrollment, change, action, reason) =>
  audit(ctx, session, {
    action,
    entityType: ENROLLMENT,
    entityId: enrollment._id,
    reason,
    details: {
      changeId: change._id,
      fromPolicyCode: change.fromPolicyCode,
      toPolicyCode: change.toPolicyCode,
      academicTermId: change.academicTermId,
    },
  });

// Nothing of the term, or of a later one, may be charged or registered yet.
const checkUntouched = async (ctx, session, enrollment, term) => {
  const termIds = await models.AcademicTermModel.distinct("_id", {
    tenantId: ctx.tenantId,
    startDate: { $gte: term.startDate },
  }).session(session);
  const own = {
    tenantId: ctx.tenantId,
    enrollmentId: enrollment._id,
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

// Checked when the change is asked for, and again when it is approved.
const checkChange = async (ctx, session, enrollment, term, toPolicyCode) => {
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
  const { allowedAt } = from.changeRules;
  if (allowedAt === "not_allowed") {
    throw conflict("change_not_allowed", "The student's financial policy allows no change.");
  }
  if (allowedAt === "new_year") {
    const earlier = await models.AcademicTermModel.exists({
      tenantId: ctx.tenantId,
      academicYearId: term.academicYearId,
      startDate: { $lt: term.startDate },
    }).session(session);
    if (earlier) {
      throw conflict(
        "only_at_new_year",
        "The policy allows a change only with the first term of an academic year.",
      );
    }
  }
  if (from.code === toPolicyCode) {
    throw conflict("same_policy", "The student already has this financial policy.");
  }
  await findPolicy(ctx, { ...lookup, code: toPolicyCode }); // Published, and fits the student.
  await checkUntouched(ctx, session, enrollment, term);
  return from;
};

const load = async (ctx, session, enrollmentId) => {
  const enrollment = await loadOwned(ctx, ENROLLMENT, enrollmentId, session);
  await lockStudent(ctx, enrollment.studentId, session);
  return enrollment;
};
const changeOf = (enrollment, changeId) => {
  const change = enrollment.financialPolicyChanges.id(readId(changeId, "changeId"));
  if (!change) throw notFound("Policy change");
  return change;
};

const submitChange = (ctx, enrollmentId, body) => {
  const termId = readId(body?.academicTermId, "academicTermId");
  const toPolicyCode = readText(body.policyCode, "policyCode").toLowerCase();
  const reason = readText(body.reason, "reason");
  return inTransaction(async (session) => {
    const enrollment = await load(ctx, session, enrollmentId);
    if (["withdrawn", "completed", "cancelled", "transferred"].includes(enrollment.status)) {
      throw conflict("study_ended", "The student does not study in this program any more.");
    }
    const term = await loadOwned(ctx, "AcademicTermModel", termId, session);
    const other = enrollment.financialPolicyChanges.some(
      (change) =>
        change.status === "submitted" ||
        (change.status === "approved" && change.effectiveFrom >= term.startDate),
    );
    if (other) {
      throw conflict("change_exists", "Another change is open or approved. Cancel it first.");
    }
    const from = await checkChange(ctx, session, enrollment, term, toPolicyCode);
    enrollment.financialPolicyChanges.push({
      fromPolicyCode: from.code,
      toPolicyCode,
      academicTermId: term._id,
      effectiveFrom: term.startDate,
      reason,
      requestedBy: ctx.userId,
    });
    await enrollment.save({ session });
    const change = enrollment.financialPolicyChanges.at(-1);
    await logChange(ctx, session, enrollment, change, "submit_policy_change", reason);
    return change;
  });
};

const decideChange = (ctx, enrollmentId, changeId, body) => {
  const decision = readChoice(body?.decision, ["approved", "rejected"], "decision");
  const note = body.note === undefined ? undefined : readText(body.note, "note");
  return inTransaction(async (session) => {
    const enrollment = await load(ctx, session, enrollmentId);
    const change = changeOf(enrollment, changeId);
    if (change.status !== "submitted") {
      throw conflict("already_decided", "Only a submitted change can be decided.");
    }
    if (decision === "approved") {
      const term = await loadOwned(ctx, "AcademicTermModel", change.academicTermId, session);
      const from = await checkChange(ctx, session, enrollment, term, change.toPolicyCode);
      change.openDebt = from.changeRules.openDebt;
      change.effectiveFrom = term.startDate; // The term may have moved.
    }
    change.set({
      status: decision,
      decidedAt: new Date(),
      decidedBy: ctx.userId,
      decisionNote: note,
    });
    await enrollment.save({ session });
    await logChange(ctx, session, enrollment, change, `${decision}_policy_change`, note);
    return change;
  });
};

// Possible until the term is charged. After that, ask for a new change.
const cancelChange = (ctx, enrollmentId, changeId, body) => {
  const reason = readText(body?.reason, "reason");
  return inTransaction(async (session) => {
    const enrollment = await load(ctx, session, enrollmentId);
    const change = changeOf(enrollment, changeId);
    if (!["submitted", "approved"].includes(change.status)) {
      throw conflict("already_closed", "This change is already closed.");
    }
    if (change.status === "approved") {
      const term = await loadOwned(ctx, "AcademicTermModel", change.academicTermId, session);
      await checkUntouched(ctx, session, enrollment, term);
    }
    change.set({
      status: "cancelled",
      decidedAt: new Date(),
      decidedBy: ctx.userId,
      decisionNote: reason,
    });
    await enrollment.save({ session });
    await logChange(ctx, session, enrollment, change, "cancel_policy_change", reason);
    return change;
  });
};

const listChanges = async (ctx, enrollmentId) =>
  (await loadOwned(ctx, ENROLLMENT, enrollmentId)).financialPolicyChanges;

module.exports = { submitChange, decideChange, cancelChange, listChanges };
