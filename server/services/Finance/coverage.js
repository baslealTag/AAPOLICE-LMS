const models = require("../../models");
const { toCents, percentOf, sum, least } = require("../../utils/money");
const { conflict } = require("./core");

const { StudentSponsorshipModel, StudentInvoiceModel } = models;

const includes = (list, id) => list.some((entry) => String(entry) === String(id));

// Does a sponsorship pay for this term?
const coversTerm = (sponsorship, term) => {
  const { periodType, endedFrom, validFrom, validUntil } = sponsorship;
  const start = term.startDate;
  if (endedFrom && start >= endedFrom) return false;
  if (periodType === "terms") return includes(sponsorship.academicTermIds, term._id);
  if (periodType === "years") {
    return includes(sponsorship.academicYearIds, term.academicYearId);
  }
  return start >= validFrom && (!validUntil || start < validUntil);
};

// What a sponsorship already pays on other invoices of the same term, year or
// altogether.
const alreadyUsed = async (ctx, session, sponsorship, { term, exceptSourceId }) => {
  const filter = {
    tenantId: ctx.tenantId,
    studentId: sponsorship.studentId,
    status: { $ne: "voided" },
    "discounts.sponsorshipId": sponsorship._id,
    "source.subjectId": { $ne: exceptSourceId },
  };
  if (sponsorship.maximumPer === "term") filter.academicTermId = term._id;
  if (sponsorship.maximumPer === "year") {
    const terms = await models.AcademicTermModel.find({
      tenantId: ctx.tenantId,
      academicYearId: term.academicYearId,
    }).session(session);
    filter.academicTermId = { $in: terms.map((entry) => entry._id) };
  }
  const invoices = await StudentInvoiceModel.find(filter).session(session);
  return sum(
    invoices.flatMap((invoice) =>
      invoice.discounts
        .filter((entry) => String(entry.sponsorshipId) === String(sponsorship._id))
        .map((entry) => toCents(entry.amount)),
    ),
  );
};

// Splits invoice lines between the student and the sponsors. Returns one entry
// for each sponsorship that pays something: { sponsorship, sponsor, lines,
// total }. Percentages are taken from line.owed, the student's part after any
// government funding, so all sponsors together can never pay more than that.
const coverageOf = async (
  ctx,
  session,
  { enrollment, academicTermId, currency, lines, exceptSourceId },
) => {
  if (!lines.length) return [];
  const term = await models.AcademicTermModel.findOne({
    _id: academicTermId,
    tenantId: ctx.tenantId,
  }).session(session);
  const approved = await StudentSponsorshipModel.find({
    tenantId: ctx.tenantId,
    enrollmentId: enrollment._id,
    status: "approved",
  })
    .sort({ _id: 1 })
    .session(session);
  const sponsorships = approved.filter((entry) => coversTerm(entry, term));

  const left = lines.map((line) => line.owed);
  const covered = [];
  for (const sponsorship of sponsorships) {
    if (sponsorship.currency !== currency) {
      throw conflict("currency_mismatch", "A sponsorship uses another currency.");
    }
    let limit = null;
    if (sponsorship.maximumAmount != null) {
      const used = await alreadyUsed(ctx, session, sponsorship, { term, exceptSourceId });
      limit = toCents(sponsorship.maximumAmount) - used;
    }
    const parts = [];
    lines.forEach((line, index) => {
      const rule = sponsorship.coverage.find((entry) => entry.category === line.category);
      if (!rule || (line.repeated && sponsorship.coverRepeatedCourses !== "yes")) return;
      let amount = least(percentOf(line.owed, rule.percent), left[index]);
      if (limit !== null) amount = least(amount, limit);
      if (amount <= 0n) return;
      left[index] -= amount;
      if (limit !== null) limit -= amount;
      const { feeItemId, category, chargeBasis, description } = line;
      parts.push({
        feeItemId,
        category,
        chargeBasis,
        description,
        quantity: 1,
        unitAmount: amount,
        amount,
      });
    });
    if (!parts.length) continue;
    covered.push({
      sponsorship,
      sponsor: await models.SponsorModel.findOne({
        _id: sponsorship.sponsorId,
        tenantId: ctx.tenantId,
      }).session(session),
      lines: parts,
      total: sum(parts.map((part) => part.amount)),
    });
  }
  return covered;
};

module.exports = { coverageOf, coversTerm };
