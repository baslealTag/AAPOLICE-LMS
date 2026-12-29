const models = require("../../models");
const { toCents, toText } = require("../../utils/money");
const {
  FinanceError,
  invalid,
  conflict,
  pick,
  readId,
  readText,
  readChoice,
  readDate,
  loadOwned,
  inTransaction,
  lockStudent,
  audit,
} = require("./core");
const { OPEN } = require("./invoices");
const { coversTerm } = require("./coverage");
const termCharges = require("./termCharges");

const { SponsorModel, StudentSponsorshipModel, StudentInvoiceModel, PaymentModel } = models;
const MOST_STUDENTS = 200;

const log = (ctx, session, action, record, reason, details = {}) =>
  audit(ctx, session, {
    action,
    entityType: record.constructor.modelName,
    entityId: record._id,
    reason,
    details,
  });

// ---- Sponsors ----

const SPONSOR_FIELDS = ["name", "sponsorType", "contact", "taxNumber", "status"];

const createSponsor = (ctx, body) =>
  inTransaction(async (session) => {
    const sponsor = new SponsorModel({
      ...pick(body, SPONSOR_FIELDS),
      code: readText(body?.code, "code"),
      tenantId: ctx.tenantId,
      createdBy: ctx.userId,
    });
    await sponsor.save({ session });
    await log(ctx, session, "create_sponsor", sponsor);
    return sponsor;
  });

const updateSponsor = (ctx, id, body) =>
  inTransaction(async (session) => {
    const sponsor = await loadOwned(ctx, "SponsorModel", id, session);
    sponsor.set(pick(body, SPONSOR_FIELDS));
    await sponsor.save({ session });
    await log(ctx, session, "update_sponsor", sponsor);
    return sponsor;
  });

// What a sponsor owes now, and its money that is not divided yet.
const statement = async (ctx, id) => {
  const sponsor = await loadOwned(ctx, "SponsorModel", id);
  const match = { tenantId: sponsor.tenantId, sponsorId: sponsor._id };
  const [owed, credit] = await Promise.all([
    StudentInvoiceModel.aggregate([
      { $match: { ...match, status: { $in: OPEN } } },
      {
        $group: {
          _id: "$currency",
          balance: { $sum: "$totals.balance" },
          invoices: { $sum: 1 },
          students: { $addToSet: "$studentId" },
        },
      },
    ]),
    PaymentModel.aggregate([
      { $match: { ...match, status: "confirmed", direction: "incoming" } },
      { $group: { _id: "$currency", amount: { $sum: "$unallocatedAmount" } } },
    ]),
  ]);
  const text = (value) => toText(toCents(value ?? 0));
  const currencies = [...new Set([...owed, ...credit].map((entry) => entry._id))];
  return {
    sponsor,
    balances: currencies.map((currency) => {
      const debt = owed.find((entry) => entry._id === currency);
      return {
        currency,
        owed: text(debt?.balance),
        openInvoices: debt?.invoices || 0,
        students: debt?.students.length || 0,
        unallocated: text(credit.find((entry) => entry._id === currency)?.amount),
      };
    }),
  };
};

// ---- Sponsorships ----

const SPONSORSHIP_FIELDS = [
  "coverage",
  "coverRepeatedCourses",
  "maximumAmount",
  "maximumPer",
  "currency",
  "billing",
  "paymentDueDays",
  "referenceNumber",
  "documentPath",
];
const readIds = (list, field) => {
  if (!Array.isArray(list) || !list.length || list.length > MOST_STUDENTS) {
    throw invalid("invalid_value", `${field} must be a list of 1 to ${MOST_STUDENTS} ids.`);
  }
  return [...new Set(list.map((id) => String(readId(id, field))))];
};
const categories = models.FeeScheduleVersionModel.schema
  .path("items")
  .schema.path("category").enumValues;

// Which semesters are paid: exactly one of academicTermIds, academicYearIds or
// validFrom (with an optional validUntil).
const PERIODS = { terms: "academicTermIds", years: "academicYearIds", dates: "validFrom" };
const readPeriod = (body) => {
  const given = Object.entries(PERIODS).filter(([, field]) => body[field] != null);
  if (given.length !== 1) {
    throw invalid(
      "invalid_period",
      "Give one of academicTermIds, academicYearIds or validFrom.",
    );
  }
  const [periodType, field] = given[0];
  if (periodType !== "dates") {
    if (body.validUntil != null) {
      throw invalid("invalid_period", "validUntil is used only with validFrom.");
    }
    return { periodType, [field]: readIds(body[field], field) };
  }
  const validFrom = readDate(body.validFrom, "validFrom");
  const validUntil =
    body.validUntil == null ? undefined : readDate(body.validUntil, "validUntil");
  if (validUntil && validUntil <= validFrom) {
    throw invalid("invalid_date", "validUntil must be after validFrom.");
  }
  return { periodType, validFrom, validUntil };
};
const checkPeriod = async (ctx, session, { academicTermIds, academicYearIds }) => {
  for (const [modelName, ids] of [
    ["AcademicTermModel", academicTermIds],
    ["AcademicYearModel", academicYearIds],
  ]) {
    for (const id of ids || []) await loadOwned(ctx, modelName, id, session);
  }
};

// The same promise for one or many students. All are saved, or none. Sending
// the same Idempotency-Key again returns the first records.
const submitSponsorships = (ctx, body, key) => {
  const requestKey = readText(key, "The Idempotency-Key header");
  const sponsorId = readId(body?.sponsorId, "sponsorId");
  const enrollmentIds = readIds(body.enrollmentIds, "enrollmentIds");
  const period = readPeriod(body);
  for (const entry of Array.isArray(body.coverage) ? body.coverage : []) {
    readChoice(entry?.category, categories, "coverage category");
  }
  if (body.maximumAmount != null) {
    try {
      toCents(body.maximumAmount);
    } catch {
      throw invalid("invalid_amount", 'maximumAmount must be text such as "3000.00".');
    }
  }
  return inTransaction(async (session) => {
    const sponsor = await loadOwned(ctx, "SponsorModel", sponsorId, session);
    if (sponsor.status !== "active") {
      throw conflict("sponsor_inactive", "This sponsor is not active.");
    }
    const enrollments = await models.StudentProgramEnrollmentModel.find({
      _id: { $in: enrollmentIds },
      tenantId: ctx.tenantId,
    }).session(session);
    if (enrollments.length !== enrollmentIds.length) {
      throw new FinanceError(404, "not_found", "An enrollment was not found.");
    }
    await checkPeriod(ctx, session, period);
    const keyOf = (id) => `sponsorship:${requestKey}:${id}`;
    const known = await StudentSponsorshipModel.find({
      tenantId: ctx.tenantId,
      idempotencyKey: { $in: enrollmentIds.map(keyOf) },
    }).session(session);
    if (known.length) {
      if (
        known.length === enrollmentIds.length &&
        known.every((record) => String(record.sponsorId) === String(sponsorId))
      ) {
        return known;
      }
      throw conflict(
        "idempotency_key_reused",
        "This Idempotency-Key was used for a different request.",
      );
    }
    const records = [];
    for (const enrollment of enrollments) {
      const record = new StudentSponsorshipModel({
        ...pick(body, SPONSORSHIP_FIELDS),
        tenantId: ctx.tenantId,
        sponsorId,
        studentId: enrollment.studentId,
        enrollmentId: enrollment._id,
        ...period,
        idempotencyKey: keyOf(enrollment._id),
        createdBy: ctx.userId,
      });
      await record.save({ session });
      await log(ctx, session, "submit_sponsorship", record);
      records.push(record);
    }
    return records;
  });
};

// The first and last moment of a period that can still receive new terms. A
// list of terms cannot, so it has none.
const rangesOf = async (ctx, session, record) => {
  let ranges = [];
  if (record.periodType === "dates") ranges = [[record.validFrom, record.validUntil]];
  if (record.periodType === "years") {
    const years = await models.AcademicYearModel.find({
      _id: { $in: record.academicYearIds },
      tenantId: ctx.tenantId,
    }).session(session);
    ranges = years
      .filter((year) => year.startDate && year.endDate)
      .map((year) => [year.startDate, year.endDate]);
  }
  const { endedFrom } = record;
  return ranges.map(([from, until]) => [
    from.getTime(),
    Math.min(until?.getTime() ?? Infinity, endedFrom?.getTime() ?? Infinity),
  ]);
};
const meet = async (ctx, session, a, b, terms) => {
  if (terms.some((term) => coversTerm(a, term) && coversTerm(b, term))) return true;
  if (a.periodType === "years" && b.periodType === "years") {
    const own = new Set(a.academicYearIds.map(String));
    return b.academicYearIds.some((id) => own.has(String(id)));
  }
  const [first, second] = [await rangesOf(ctx, session, a), await rangesOf(ctx, session, b)];
  return first.some(([from, until]) =>
    second.some(([start, end]) => from < end && start < until),
  );
};

// All sponsors of one enrollment together may not promise more than 100
// percent of a category at the same time.
const refuseOverlap = async (ctx, session, record) => {
  const approved = await StudentSponsorshipModel.find({
    tenantId: ctx.tenantId,
    enrollmentId: record.enrollmentId,
    _id: { $ne: record._id },
    status: "approved",
  }).session(session);
  const terms = await models.AcademicTermModel.find({
    tenantId: ctx.tenantId,
  }).session(session);
  const others = [];
  for (const other of approved) {
    if (await meet(ctx, session, record, other, terms)) others.push(other);
  }
  for (const { category, percent } of record.coverage) {
    const total = others
      .flatMap((other) => other.coverage)
      .filter((entry) => entry.category === category)
      .reduce((sum, entry) => sum + entry.percent, percent);
    if (total > 100) {
      throw conflict(
        "above_100_percent",
        `Sponsors would pay ${total} percent of ${category}.`,
      );
    }
  }
};

// Bills the terms that are already invoiced again, because who pays changed.
const updateTerms = async (ctx, session, record, student) => {
  const invoices = await StudentInvoiceModel.find({
    tenantId: ctx.tenantId,
    enrollmentId: record.enrollmentId,
    sponsorId: null,
    "source.subjectType": "StudentTermRegistrationModel",
    status: { $ne: "voided" },
  }).session(session);
  const registrations = await models.StudentTermRegistrationModel.find({
    _id: { $in: invoices.map((invoice) => invoice.source.subjectId) },
    tenantId: ctx.tenantId,
    status: { $in: ["approved", "registered"] },
  }).session(session);
  for (const registration of registrations) {
    await termCharges.sync(ctx, session, {
      registration,
      student,
      confirmed: registration.status === "registered",
    });
  }
};

const decideOne = (ctx, id, decision, note) =>
  inTransaction(async (session) => {
    const record = await loadOwned(ctx, "StudentSponsorshipModel", id, session);
    const student = await lockStudent(ctx, record.studentId, session);
    if (record.status === decision) return; // A retry.
    if (record.status !== "submitted") {
      throw conflict("already_decided", "This sponsorship is already decided.");
    }
    if (decision === "approved") {
      const sponsor = await loadOwned(ctx, "SponsorModel", record.sponsorId, session);
      if (sponsor.status !== "active") {
        throw conflict("sponsor_inactive", "This sponsor is not active.");
      }
      await refuseOverlap(ctx, session, record);
    }
    record.set({
      status: decision,
      decidedAt: new Date(),
      decidedBy: ctx.userId,
      decisionNote: note,
    });
    await record.save({ session });
    if (decision === "approved") await updateTerms(ctx, session, record, student);
    await log(ctx, session, `${decision}_sponsorship`, record, note, {
      sponsorId: record.sponsorId,
    });
  });

// Decides one or many. One student's problem does not stop the others.
const decideSponsorships = async (ctx, body) => {
  const ids = readIds(body?.sponsorshipIds, "sponsorshipIds");
  const decision = readChoice(body.decision, ["approved", "rejected"], "decision");
  const note = body.note === undefined ? undefined : readText(body.note, "note");
  const summary = { decided: [], errors: [] };
  for (const id of ids) {
    try {
      await decideOne(ctx, id, decision, note);
      summary.decided.push(id);
    } catch (error) {
      if (!(error instanceof FinanceError)) throw error;
      summary.errors.push({ sponsorshipId: id, code: error.code, message: error.message });
    }
  }
  return summary;
};

// Stops a sponsorship from a term (academicTermId) or a date (endsAt). That
// term and later ones go back to the student; earlier ones stay with the
// sponsor.
const endSponsorship = (ctx, id, body = {}) => {
  if (Boolean(body.academicTermId) === Boolean(body.endsAt)) {
    throw invalid("missing_value", "Give academicTermId or endsAt.");
  }
  const reason = readText(body.reason, "reason");
  return inTransaction(async (session) => {
    const record = await loadOwned(ctx, "StudentSponsorshipModel", id, session);
    const student = await lockStudent(ctx, record.studentId, session);
    if (record.status !== "approved") {
      throw conflict("not_approved", "Only an approved sponsorship can be ended.");
    }
    const endedFrom = body.academicTermId
      ? (await loadOwned(ctx, "AcademicTermModel", body.academicTermId, session)).startDate
      : readDate(body.endsAt, "endsAt");
    if (record.endedFrom && endedFrom > record.endedFrom) {
      throw conflict("already_ended", "This sponsorship already ended earlier.");
    }
    record.set({ endedFrom, endedBy: ctx.userId, endReason: reason });
    await record.save({ session });
    await updateTerms(ctx, session, record, student);
    await log(ctx, session, "end_sponsorship", record, reason, { endedFrom });
    return record;
  });
};

module.exports = {
  createSponsor,
  updateSponsor,
  statement,
  submitSponsorships,
  decideSponsorships,
  endSponsorship,
};
