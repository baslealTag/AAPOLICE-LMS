const models = require("../../models");
const { toCents, toDecimal, toText, divide } = require("../../utils/money");
const {
  FinanceError,
  invalid,
  conflict,
  readId,
  readText,
  readChoice,
  readDate,
  loadOwned,
  inTransaction,
  lockStudent,
  audit,
} = require("./core");
const { findPolicy, findFeeSchedule } = require("./versions");
const costs = require("./costs");

const { StudentServiceChoiceModel, StudentServiceCostModel, StudentAllowancePaymentModel } =
  models;
const DAY = 86400000;
const LIVE = ["pending", "posted"];

// "2027-03" -> the first day of March 2027, UTC.
const readMonth = (value, field) => {
  const month = new Date(`${value}-01T00:00:00.000Z`);
  if (!/^\d{4}-\d{2}$/.test(String(value)) || Number.isNaN(month.getTime())) {
    throw invalid("invalid_month", `${field} must look like 2027-03.`);
  }
  return month;
};
const nextMonth = (month) =>
  new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 1));
const monthText = (month) => month.toISOString().slice(0, 7);
const dayStart = (date) => new Date(Math.floor(date.getTime() / DAY) * DAY);
const latest = (...dates) => new Date(Math.max(...dates.filter(Boolean)));
const earliest = (...dates) => new Date(Math.min(...dates.filter(Boolean)));
const days = (start, end) => Math.max(0, Math.round((end - start) / DAY));

// ---- Meal choice ----

// The newest approved choice that has started. One choice at a time is in
// force, so cafeteria and cash can never both apply.
const choiceInForce = (ctx, enrollmentId, month, session) =>
  StudentServiceChoiceModel.findOne({
    tenantId: ctx.tenantId,
    enrollmentId,
    service: "meal",
    status: "approved",
    effectiveFrom: { $lte: month },
  })
    .sort({ effectiveFrom: -1 })
    .session(session || null);

const submitChoice = async (ctx, body) => {
  const enrollmentId = readId(body?.enrollmentId, "enrollmentId");
  const choice = readChoice(
    body.choice,
    ["in_kind", "cash_allowance", "not_used"],
    "choice",
  );
  const effectiveFrom = readMonth(body.effectiveFrom, "effectiveFrom");
  const payoutAccount =
    choice === "cash_allowance"
      ? {
          provider: readText(body.payoutAccount?.provider, "payoutAccount.provider"),
          accountName: readText(body.payoutAccount?.accountName, "payoutAccount.accountName"),
          accountNumber: readText(
            body.payoutAccount?.accountNumber,
            "payoutAccount.accountNumber",
          ),
        }
      : undefined;
  return inTransaction(async (session) => {
    const enrollment = await loadOwned(
      ctx,
      "StudentProgramEnrollmentModel",
      enrollmentId,
      session,
    );
    const [record] = await StudentServiceChoiceModel.create(
      [
        {
          tenantId: ctx.tenantId,
          studentId: enrollment.studentId,
          enrollmentId,
          choice,
          effectiveFrom,
          payoutAccount,
          createdBy: ctx.userId,
        },
      ],
      { session },
    );
    await audit(ctx, session, {
      action: "submit_meal_choice",
      entityType: "StudentServiceChoiceModel",
      entityId: record._id,
      details: { choice, effectiveFrom: monthText(effectiveFrom) },
    });
    const result = record.toObject();
    delete result.payoutAccount;
    return result;
  });
};

// No meal cost may exist from this month on, or a month could change its mode.
const refuseRecordedMonths = async (ctx, session, enrollmentId, from) => {
  const recorded = await StudentServiceCostModel.exists({
    tenantId: ctx.tenantId,
    enrollmentId,
    category: "meal",
    status: { $in: LIVE },
    periodEnd: { $gt: from },
  }).session(session);
  if (recorded) {
    throw conflict(
      "month_already_recorded",
      "Meals or an allowance are already recorded for this month or a later one.",
    );
  }
};

const decideChoice = (ctx, id, body) => {
  const decision = readChoice(
    body?.decision,
    ["approved", "rejected", "cancelled"],
    "decision",
  );
  const note = body.note === undefined ? undefined : readText(body.note, "note");
  return inTransaction(async (session) => {
    const record = await loadOwned(ctx, "StudentServiceChoiceModel", id, session);
    await lockStudent(ctx, record.studentId, session);
    const allowed = record.status === "submitted" ? true : decision === "cancelled" && record.status === "approved";
    if (!allowed) throw conflict("already_decided", "This choice is already decided.");
    if (decision !== "rejected") {
      await refuseRecordedMonths(ctx, session, record.enrollmentId, record.effectiveFrom);
    }
    if (decision === "approved" && record.choice === "cash_allowance") {
      const enrollment = await loadOwned(
        ctx,
        "StudentProgramEnrollmentModel",
        record.enrollmentId,
        session,
      );
      const term = await models.AcademicTermModel.findOne({
        tenantId: ctx.tenantId,
        startDate: { $lt: nextMonth(record.effectiveFrom) },
        endDate: { $gt: record.effectiveFrom },
      }).session(session);
      const policy = await findPolicy(ctx, {
        enrollment,
        academicYearId: term?.academicYearId,
        date: latest(record.effectiveFrom, term?.startDate),
        onDate: term?.startDate,
        session,
      });
      if (policy.serviceRules.mealAllowance !== "yes") {
        throw conflict(
          "allowance_not_allowed",
          "The financial policy of this student has no meal allowance.",
        );
      }
    }
    record.status = decision;
    record.decidedAt = new Date();
    record.decidedBy = ctx.userId;
    record.decisionNote = note;
    try {
      await record.save({ session });
    } catch (error) {
      if (error?.code !== 11000) throw error;
      throw conflict(
        "choice_exists",
        "Another choice is already approved from this month. Cancel it first.",
      );
    }
    await audit(ctx, session, {
      action: `${decision}_meal_choice`,
      entityType: "StudentServiceChoiceModel",
      entityId: record._id,
      reason: note,
      details: { choice: record.choice, effectiveFrom: monthText(record.effectiveFrom) },
    });
    return record;
  });
};

// ---- Costs of one month ----

const priceFor = (fee, category, roomType) => {
  const items = fee.items.filter(
    (item) => item.category === category && item.chargeBasis === "per_month",
  );
  const item =
    items.find((entry) => entry.roomType && entry.roomType === roomType) ||
    items.find((entry) => !entry.roomType);
  if (!item) {
    throw conflict("no_price", `The price list has no monthly price for ${category}.`);
  }
  return item;
};

const mealService = async (ctx, session, input) => {
  const { enrollment, policy, fee, term, month, period } = input;
  if (!costs.ruleFor(policy, "meal")) return null;
  const choice = await choiceInForce(ctx, enrollment._id, month, session);
  // Meal cash chosen under an earlier fee program ends with that program.
  const allowance = policy.serviceRules.mealAllowance === "yes";
  const old =
    choice?.choice === "cash_allowance" &&
    !allowance &&
    enrollment.financialPolicyChanges.some(
      (change) =>
        change.status === "approved" &&
        change.effectiveFrom >= choice.effectiveFrom &&
        change.effectiveFrom <= term.startDate,
    );
  const mode = (!old && choice?.choice) || policy.serviceRules.defaultMealChoice;
  if (mode === "not_used") return null;
  const cash = mode === "cash_allowance";
  if (cash && !allowance) {
    throw conflict("allowance_not_allowed", "The financial policy has no meal allowance.");
  }
  return {
    category: "meal",
    cash,
    choice,
    item: priceFor(fee, cash ? "meal_allowance" : "meal"),
    ...period,
    periodKey: `meal:${monthText(month)}`,
    source: choice && !old && {
      subjectType: "StudentServiceChoiceModel",
      subjectId: choice._id,
    },
  };
};

const housingServices = async (ctx, session, { enrollment, policy, fee, month, period }) => {
  if (!costs.ruleFor(policy, "housing")) return [];
  const allocations = await models.HousingAllocationModel.find({
    tenantId: ctx.tenantId,
    studentId: enrollment.studentId,
    status: { $in: ["checked_in", "ended"] },
    "checkIn.at": { $lt: period.periodEnd },
  })
    .sort({ "checkIn.at": 1 })
    .session(session);
  const stays = allocations
    .map((allocation) => {
      const left = allocation.checkOut?.at || allocation.endedAt;
      return {
        allocation,
        periodStart: latest(period.periodStart, dayStart(allocation.checkIn.at)),
        periodEnd: earliest(period.periodEnd, left && dayStart(left)),
      };
    })
    .filter((stay) => days(stay.periodStart, stay.periodEnd) > 0);
  // A full month is charged once, for the last room.
  const charged =
    policy.serviceRules.partialMonth === "full_month" ? stays.slice(-1) : stays;
  const services = [];
  for (const { allocation, ...stay } of charged) {
    const room = await models.HousingRoomModel.findOne({
      _id: allocation.roomId,
      tenantId: ctx.tenantId,
    }).session(session);
    services.push({
      category: "housing",
      item: priceFor(fee, "housing", room?.roomType),
      ...stay,
      periodKey: `housing:${monthText(month)}:${allocation._id}`,
      source: { subjectType: "HousingAllocationModel", subjectId: allocation._id },
    });
  }
  return services;
};

const recordService = async (ctx, session, input) => {
  const { service, student, enrollment, policy, fee, month, term } = input;
  // By student, not enrollment: somebody in two programs eats and sleeps once.
  const key = {
    tenantId: ctx.tenantId,
    studentId: enrollment.studentId,
    periodKey: service.periodKey,
    status: { $in: LIVE },
  };
  if (await StudentServiceCostModel.exists(key).session(session)) {
    return { service: service.category, result: "already_recorded" };
  }
  // Cash is prepared during the month; a service is charged after it was given.
  if (!service.cash && service.periodEnd > new Date()) {
    return { service: service.category, result: "month_not_finished" };
  }
  const price = toCents(service.item.amount);
  const full =
    policy.serviceRules.partialMonth === "full_month"
      ? price
      : divide(
          price * BigInt(days(service.periodStart, service.periodEnd)),
          BigInt(days(month, nextMonth(month))),
        );
  if (full === 0n) return { service: service.category, result: "no_cost" };
  const recoverable =
    !service.cash || policy.serviceRules.mealAllowanceRecoverable === "yes";
  const parts = recoverable
    ? costs.split(policy, service.category, full)
    : { treatment: "government_funded", owed: 0n, funded: full };
  const cost = await costs.record(ctx, session, {
    student,
    enrollment,
    policy,
    fee,
    item: service.item,
    full,
    parts,
    category: service.category,
    deliveryMode: service.cash ? "cash" : "in_kind",
    quantity: 1,
    academicTermId: term._id,
    periodStart: service.periodStart,
    periodEnd: service.periodEnd,
    periodKey: service.periodKey,
    source: service.source || undefined,
    pending: service.cash,
  });
  if (service.cash) {
    const { payoutAccount } = await StudentServiceChoiceModel.findById(
      service.choice._id,
    )
      .select("+payoutAccount")
      .session(session);
    await StudentAllowancePaymentModel.create(
      [
        {
          tenantId: ctx.tenantId,
          studentId: enrollment.studentId,
          enrollmentId: enrollment._id,
          serviceChoiceId: service.choice._id,
          serviceCostId: cost._id,
          month,
          amount: cost.fullCost,
          currency: cost.currency,
          payoutAccount,
          createdBy: ctx.userId,
        },
      ],
      { session },
    );
  }
  await audit(ctx, session, {
    action: service.cash ? "calculate_meal_allowance" : "record_service_cost",
    entityType: "StudentServiceCostModel",
    entityId: cost._id,
    details: {
      period: service.periodKey,
      fullCost: toText(full),
      governmentFunded: toText(parts.funded),
      studentObligation: toText(parts.owed),
      financialPolicyVersionId: policy._id,
    },
  });
  return { service: service.category, result: service.cash ? "allowance_calculated" : "recorded" };
};

const recordEnrollmentMonth = (ctx, { registration, term, month }) =>
  inTransaction(async (session) => {
    const student = await lockStudent(ctx, registration.studentId, session);
    const enrollment = await models.StudentProgramEnrollmentModel.findOne({
      _id: registration.enrollmentId,
      tenantId: ctx.tenantId,
    }).session(session);
    const period = {
      periodStart: latest(month, dayStart(term.startDate)),
      periodEnd: earliest(
        nextMonth(month),
        dayStart(term.endDate),
        enrollment.endDate && dayStart(enrollment.endDate),
      ),
    };
    if (enrollment.status === "cancelled" || days(period.periodStart, period.periodEnd) < 1) {
      return [];
    }
    const lookup = {
      enrollment,
      academicYearId: term.academicYearId,
      date: period.periodStart,
      onDate: term.startDate,
      session,
    };
    const policy = await findPolicy(ctx, lookup);
    if (!["meal", "housing"].some((category) => costs.ruleFor(policy, category))) {
      return [];
    }
    const fee = await findFeeSchedule(ctx, { ...lookup, policy });
    const context = { enrollment, policy, fee, term, month, period };
    const services = [
      await mealService(ctx, session, context),
      ...(await housingServices(ctx, session, context)),
    ].filter(Boolean);
    const results = [];
    for (const service of services) {
      results.push(
        await recordService(ctx, session, { ...context, service, student }),
      );
    }
    return results;
  });

// Records meals, dormitory and allowances of one month for the registered
// students of a term. Safe to repeat: what exists is skipped. One student's
// problem does not stop the others.
const recordMonth = async (ctx, body) => {
  const term = await loadOwned(ctx, "AcademicTermModel", body?.academicTermId);
  const month = readMonth(body.month, "month");
  if (month > new Date()) throw invalid("invalid_month", "The month has not started.");
  if (!(month < term.endDate && nextMonth(month) > term.startDate)) {
    throw invalid("invalid_month", "The month is outside the term.");
  }
  const filter = {
    tenantId: ctx.tenantId,
    academicTermId: term._id,
    status: "registered",
    current: "yes",
  };
  if (body.enrollmentIds !== undefined) {
    if (!Array.isArray(body.enrollmentIds)) {
      throw invalid("invalid_value", "enrollmentIds must be a list.");
    }
    filter.enrollmentId = {
      $in: body.enrollmentIds.map((id) => readId(id, "enrollmentIds")),
    };
  }
  const summary = { students: 0, results: {}, errors: [] };
  for await (const registration of models.StudentTermRegistrationModel.find(filter).cursor()) {
    summary.students += 1;
    try {
      for (const { service, result } of await recordEnrollmentMonth(ctx, {
        registration,
        term,
        month,
      })) {
        const key = `${service}.${result}`;
        summary.results[key] = (summary.results[key] || 0) + 1;
      }
    } catch (error) {
      if (!(error instanceof FinanceError)) throw error;
      summary.errors.push({
        enrollmentId: registration.enrollmentId,
        code: error.code,
        message: error.message,
      });
    }
  }
  return summary;
};

// ---- Paying the allowance ----

const STEPS = {
  approve: { from: ["calculated", "failed"], to: "approved" },
  pay: { from: ["approved"], to: "paid" },
  fail: { from: ["approved"], to: "failed" },
  cancel: { from: ["calculated", "approved", "failed"], to: "cancelled" },
};

// The debt, if any, starts when the student really received the money.
const changeAllowance = (ctx, id, step, body = {}) => {
  const { from, to } = STEPS[step];
  const paid = step === "pay" && {
    provider: readText(body.provider, "provider").toLowerCase(),
    providerReference: readText(body.providerReference, "providerReference"),
    paidAt: readDate(body.paidAt, "paidAt"),
  };
  const reason = ["fail", "cancel"].includes(step)
    ? readText(body.reason, "reason")
    : undefined;
  return inTransaction(async (session) => {
    const allowance = await loadOwned(ctx, "StudentAllowancePaymentModel", id, session);
    await lockStudent(ctx, allowance.studentId, session);
    if (
      step === "pay" &&
      allowance.status === "paid" &&
      allowance.providerReference === paid.providerReference
    ) {
      return allowance; // A retry.
    }
    if (!from.includes(allowance.status)) {
      throw conflict("wrong_status", `An allowance that is ${allowance.status} cannot change to ${to}.`);
    }
    const cost = await loadOwned(
      ctx,
      "StudentServiceCostModel",
      allowance.serviceCostId,
      session,
    );
    allowance.status = to;
    allowance.statusReason = reason;
    if (step === "approve") {
      allowance.approvedAt = new Date();
      allowance.approvedBy = ctx.userId;
    }
    if (paid) allowance.set(paid);
    try {
      await allowance.save({ session });
    } catch (error) {
      if (error?.code !== 11000) throw error;
      throw conflict("duplicate_reference", "This provider reference is already used.");
    }
    if (step === "pay") await costs.post(ctx, session, cost);
    if (step === "cancel") {
      cost.status = "cancelled";
      await cost.save({ session });
    }
    await audit(ctx, session, {
      action: `${step}_meal_allowance`,
      entityType: "StudentAllowancePaymentModel",
      entityId: allowance._id,
      reason,
      details: {
        month: monthText(allowance.month),
        amount: String(toDecimal(toCents(allowance.amount))),
        financialPolicyVersionId: cost.financialPolicyVersionId,
      },
    });
    return allowance;
  });
};

module.exports = {
  submitChoice,
  decideChoice,
  choiceInForce,
  recordMonth,
  changeAllowance,
};
