const models = require("../../models");
const { toCents } = require("../../utils/money");
const {
  invalid,
  conflict,
  pick,
  readDate,
  loadOwned,
  inTransaction,
  audit,
} = require("./core");

// Drafting and publishing for the two versioned finance records: financial
// policies (rules) and fee schedules (prices). A published version is never
// edited; new content is a new version.

const SCOPES = {
  academicYearIds: "AcademicYearModel",
  academicYearId: "AcademicYearModel",
  programIds: "ProgramModel",
  studyModeIds: "StudyModeModel",
  cohortIds: "CohortModel",
  campusIds: "OrganizationUnitModel",
  organizationUnitId: "OrganizationUnitModel",
  academicLevelIds: "AcademicLevelModel", // Shared by all tenants.
};

const duplicates = (values) =>
  values.filter((value, index) => values.indexOf(value) !== index);

const policyProblems = (policy) => {
  const problems = [];
  const categories = policy.chargeRules.map((rule) => rule.category);
  for (const category of duplicates(categories)) {
    problems.push(`chargeRules has two rules for ${category}.`);
  }
  for (const rule of policy.chargeRules) {
    if (duplicates(rule.loadBands.map((band) => band.minimumCredits)).length) {
      problems.push(`${rule.category} has two load bands for the same credits.`);
    }
    if (
      rule.loadBands.length &&
      !rule.loadBands.some((band) => band.minimumCredits === 0)
    ) {
      problems.push(`${rule.category} needs a load band that starts at 0 credits.`);
    }
    if (rule.loadBands.length && rule.treatment !== "cost_sharing") {
      problems.push(`${rule.category}: load bands need treatment cost_sharing.`);
    }
  }
  const treatmentOf = (category) =>
    policy.chargeRules.find((rule) => rule.category === category)?.treatment ||
    "pay_now";
  const { serviceRules, registrationRules, certificateRules } = policy;
  if (serviceRules.mealAllowance === "yes") {
    if (treatmentOf("meal") === "pay_now") {
      problems.push("A meal allowance needs a meal rule that is not pay_now.");
    }
    if (!serviceRules.mealAllowanceRecoverable) {
      problems.push(
        "Decide mealAllowanceRecoverable: does the meal cash count toward the student's debt?",
      );
    }
  }
  if (
    registrationRules.currentTermPayment === "minimum_percent" &&
    !(registrationRules.currentTermMinimumPercent > 0)
  ) {
    problems.push("currentTermMinimumPercent must be above 0.");
  }
  const restrictsCertificates = [
    certificateRules.payableDebt,
    certificateRules.costSharingDebt,
  ].some((rule) => rule !== "ignore");
  if (restrictsCertificates && !policy.legalBasis) {
    problems.push("legalBasis is required when a debt can withhold a certificate.");
  }
  return problems;
};

const feeProblems = (fee) => {
  const problems = [];
  if (!fee.items.length) problems.push("items must have at least one price.");
  const amounts = [
    ...fee.items.flatMap((item) => [item.amount, item.repeatAmount]),
    fee.lateFee?.amount,
  ];
  for (const amount of amounts) {
    try {
      if (amount != null) toCents(amount);
    } catch {
      problems.push(`${amount} has more than two decimal places.`);
    }
  }
  if (fee.installmentPlan.length) {
    const total = fee.installmentPlan.reduce(
      (sum, part) => sum + Math.round(part.percent * 10000),
      0,
    );
    if (total !== 1000000) problems.push("Installment percentages must total 100.");
    if (duplicates(fee.installmentPlan.map((part) => part.sequence)).length) {
      problems.push("Installment sequences must be different.");
    }
  }
  return problems;
};

const KINDS = {
  policy: {
    modelName: "FinancialPolicyVersionModel",
    label: "financial_policy",
    problems: policyProblems,
    fields: [
      "name",
      "description",
      "academicYearIds",
      "programIds",
      "academicLevelIds",
      "studyModeIds",
      "cohortIds",
      "campusIds",
      "assignmentMode",
      "feeScheduleCode",
      "chargeRules",
      "serviceRules",
      "registrationRules",
      "debtRules",
      "repaymentRules",
      "certificateRules",
      "changeRules",
      "legalBasis",
      "validFrom",
      "validUntil",
    ],
  },
  fee: {
    modelName: "FeeScheduleVersionModel",
    label: "fee_schedule",
    problems: feeProblems,
    fields: [
      "name",
      "description",
      "organizationUnitId",
      "academicYearId",
      "programIds",
      "academicLevelIds",
      "studyModeIds",
      "cohortIds",
      "campusIds",
      "currency",
      "items",
      "installmentPlan",
      "lateFee",
      "refundRules",
      "validFrom",
      "validUntil",
    ],
  },
};

const checkScope = async (ctx, record, session) => {
  for (const [field, modelName] of Object.entries(SCOPES)) {
    const value = record.get(field);
    const ids = [...new Set([value].flat().filter(Boolean).map(String))];
    if (!ids.length) continue;
    const filter = { _id: { $in: ids } };
    if (modelName !== "AcademicLevelModel") filter.tenantId = ctx.tenantId;
    const found = await models[modelName].countDocuments(filter).session(session);
    if (found !== ids.length) {
      throw invalid("invalid_scope", `${field} names a record that was not found.`);
    }
  }
};

const versionsOf = (kindName) => {
  const kind = KINDS[kindName];
  const Model = models[kind.modelName];
  const log = (ctx, session, action, record, reason) =>
    audit(ctx, session, {
      action: `${action}_${kind.label}`,
      entityType: kind.modelName,
      entityId: record._id,
      reason,
      details: { code: record.code, version: record.version },
    });

  return {
    async list(ctx, query = {}) {
      const filter = { tenantId: ctx.tenantId };
      for (const field of ["code", "status"]) {
        if (typeof query[field] === "string") filter[field] = query[field];
      }
      return Model.find(filter).sort({ code: 1, version: -1 }).limit(200);
    },

    get: (ctx, id) => loadOwned(ctx, kind.modelName, id),

    // Without previousVersionId this starts a new family; with it, the next
    // version of that family, copied and then changed by the request.
    createDraft: (ctx, body) =>
      inTransaction(async (session) => {
        let values = { ...pick(body, kind.fields), code: body?.code, version: 1 };
        if (body?.previousVersionId) {
          const previous = await loadOwned(
            ctx,
            kind.modelName,
            body.previousVersionId,
            session,
          );
          const newest = await Model.findOne({
            tenantId: ctx.tenantId,
            code: previous.code,
          })
            .sort({ version: -1 })
            .session(session);
          const copy = pick(previous.toObject(), kind.fields);
          if (copy.items) copy.items = copy.items.map(({ _id, ...item }) => item);
          values = {
            ...copy,
            ...pick(body, kind.fields),
            code: previous.code,
            version: newest.version + 1,
            previousVersionId: newest._id,
          };
        }
        const record = new Model({
          ...values,
          tenantId: ctx.tenantId,
          createdBy: ctx.userId,
          status: "draft",
        });
        await checkScope(ctx, record, session);
        await record.save({ session });
        await log(ctx, session, "create", record);
        return record;
      }),

    updateDraft: (ctx, id, body) =>
      inTransaction(async (session) => {
        const record = await loadOwned(ctx, kind.modelName, id, session);
        if (record.status !== "draft") {
          throw conflict(
            "not_a_draft",
            "A published version cannot be edited. Create a new version.",
          );
        }
        record.set(pick(body, kind.fields));
        await checkScope(ctx, record, session);
        await record.save({ session });
        await log(ctx, session, "update", record);
        return record;
      }),

    publish: (ctx, id) =>
      inTransaction(async (session) => {
        const record = await loadOwned(ctx, kind.modelName, id, session);
        if (record.status !== "draft") {
          throw conflict("not_a_draft", "Only a draft can be published.");
        }
        const problems = kind.problems(record);
        if (!record.validFrom) problems.push("validFrom is required.");
        else if (record.validUntil && record.validUntil <= record.validFrom) {
          problems.push("validUntil must be after validFrom.");
        }
        if (problems.length) {
          throw invalid("cannot_publish", "The version is not complete.", problems);
        }
        await checkScope(ctx, record, session);
        record.status = "published";
        record.publishedAt = new Date();
        if (kindName === "policy") record.publishedBy = ctx.userId;
        await record.save({ session });
        await log(ctx, session, "publish", record);
        return record;
      }),

    // Stops new use. Records that already name this version keep it.
    retire: (ctx, id, body) =>
      inTransaction(async (session) => {
        const record = await loadOwned(ctx, kind.modelName, id, session);
        if (record.status !== "published") {
          throw conflict("not_published", "Only a published version can be retired.");
        }
        record.status = "retired";
        if (kindName === "policy") record.retiredAt = new Date();
        await record.save({ session });
        await log(ctx, session, "retire", record, body?.reason);
        return record;
      }),
  };
};

// ---- Finding the version for one student ----

// What the scopes are compared with.
const contextOf = async (ctx, enrollment, academicYearId, session) => {
  const curriculum =
    enrollment.curriculumVersionId &&
    (await models.CurriculumVersionModel.findOne({
      _id: enrollment.curriculumVersionId,
      tenantId: ctx.tenantId,
    }).session(session || null));
  return {
    academicYearIds: [academicYearId],
    programIds: [enrollment.programId],
    academicLevelIds: curriculum?.academicLevelIds || [],
    studyModeIds: [enrollment.studyModeId],
    cohortIds: [enrollment.cohortId],
    campusIds: [enrollment.campusId],
  };
};

// The number of scopes that match, or -1 when one does not.
const scopeScore = (version, context) => {
  let score = 0;
  for (const [field, own] of Object.entries(context)) {
    const single = field === "academicYearIds" ? version.academicYearId : null;
    const wanted = (single ? [single] : version[field] || []).map(String);
    if (!wanted.length) continue;
    if (!own.some((id) => id && wanted.includes(String(id)))) return -1;
    score += 1;
  }
  return score;
};

// The most specific family wins, then its newest version. Two equally specific
// families are an error to fix, never a silent guess.
const chooseVersion = (versions, context, what) => {
  const matches = versions
    .map((version) => ({ version, score: scopeScore(version, context) }))
    .filter(({ score }) => score >= 0);
  if (!matches.length) {
    throw conflict(`no_${what}`, `No published ${what.replace("_", " ")} fits this student.`);
  }
  const newest = new Map();
  for (const match of matches) {
    const known = newest.get(match.version.code);
    if (!known || known.version.version < match.version.version) {
      newest.set(match.version.code, match);
    }
  }
  const ranked = [...newest.values()].sort((a, b) => b.score - a.score);
  if (ranked.length > 1 && ranked[0].score === ranked[1].score) {
    throw conflict(
      `ambiguous_${what}`,
      `More than one ${what.replace("_", " ")} fits this student equally well.`,
      ranked.map(({ version }) => version.code),
    );
  }
  return ranked[0].version;
};

const publishedAt = (ctx, date) => ({
  tenantId: ctx.tenantId,
  status: "published",
  validFrom: { $lte: date },
  $or: [{ validUntil: null }, { validUntil: { $gt: date } }],
});

// The approved moves to another fee program that have started on a day, the
// last one first.
const changesUntil = (ctx, enrollment, date, session) =>
  models.FinancialPolicyChangeRequestModel.find({
    tenantId: ctx.tenantId,
    enrollmentId: enrollment._id,
    status: "approved",
    effectiveFrom: { $lte: date },
  })
    .sort({ effectiveFrom: -1 })
    .session(session || null);

// The policy family named for a student on a day: the last approved change that
// has started, otherwise the one the enrollment began with.
const codeOn = async (ctx, enrollment, date, session) => {
  const [last] = await changesUntil(ctx, enrollment, date, session);
  return last?.toPolicyCode || enrollment.financialPolicyCode;
};

// `date` chooses the version. `onDate` chooses the student's family; for a term
// it is the first day of the term, which may still be ahead. `code` asks for
// one family.
const findPolicy = async (
  ctx,
  { enrollment, academicYearId, date, onDate = date, code, session },
) => {
  const filter = publishedAt(ctx, date);
  const wanted = code || (await codeOn(ctx, enrollment, onDate, session));
  if (wanted) filter.code = wanted;
  else filter.assignmentMode = "automatic";
  const versions = await models.FinancialPolicyVersionModel.find(filter).session(
    session || null,
  );
  const context = await contextOf(ctx, enrollment, academicYearId, session);
  return chooseVersion(versions, context, "financial_policy");
};

const findFeeSchedule = async (
  ctx,
  { policy, enrollment, academicYearId, date, session },
) => {
  const filter = publishedAt(ctx, date);
  if (policy.feeScheduleCode) filter.code = policy.feeScheduleCode;
  const versions = await models.FeeScheduleVersionModel.find(filter).session(
    session || null,
  );
  const context = await contextOf(ctx, enrollment, academicYearId, session);
  return chooseVersion(versions, context, "fee_schedule");
};

module.exports = {
  policies: versionsOf("policy"),
  feeSchedules: versionsOf("fee"),
  publishedAt,
  changesUntil,
  findPolicy,
  findFeeSchedule,
};
