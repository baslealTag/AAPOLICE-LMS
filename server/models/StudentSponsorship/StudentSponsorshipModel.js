const mongoose = require("mongoose");
const { notNegative } = require("../../utils/notNegative");

// One sponsor's promise to pay part of one enrollment's fees. A sponsor with
// 50 students has 50 records. It covers chosen terms, academic years or dates.
const studentSponsorshipSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    sponsorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SponsorModel",
      required: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentModel",
      required: true,
    },
    enrollmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentProgramEnrollmentModel",
      required: true,
    },
    // What is paid, for example tuition 75 percent and registration 100. A
    // category that is not listed stays with the student.
    coverage: {
      type: [
        new mongoose.Schema(
          {
            category: { type: String, trim: true, lowercase: true, required: true }, // Fee category.
            // Percent of the student's own part, after government funding.
            percent: {
              type: Number,
              required: true,
              max: 100,
              validate: {
                validator: (value) => value > 0,
                message: "{PATH} must be above 0",
              },
            },
          },
          { _id: false },
        ),
      ],
      validate: {
        validator: (list) =>
          list.length > 0 &&
          new Set(list.map((entry) => entry.category)).size === list.length,
        message: "coverage needs each category once",
      },
    },
    coverRepeatedCourses: { type: String, enum: ["yes", "no"], default: "no" },
    // Most this sponsor pays for this student in one term, in one academic year,
    // or altogether. Empty = no limit.
    maximumAmount: {
      type: mongoose.Schema.Types.Decimal128,
      validate: notNegative,
    },
    maximumPer: { type: String, enum: ["term", "year", "total"], default: "term" },
    currency: { type: String, trim: true, uppercase: true, default: "ETB" },
    // invoice_sponsor = the sponsor gets its own invoice and owes the money.
    // discount_only = the institution gives it up, as with its own scholarship.
    billing: {
      type: String,
      enum: ["invoice_sponsor", "discount_only"],
      default: "invoice_sponsor",
    },
    paymentDueDays: { type: Number, min: 0, default: 30 },
    // terms = the semesters in academicTermIds; years = every term of the years
    // in academicYearIds; dates = terms that start from validFrom until
    // validUntil.
    periodType: { type: String, enum: ["terms", "years", "dates"], required: true },
    academicTermIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "AcademicTermModel" }],
      default: [],
    },
    academicYearIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "AcademicYearModel" }],
      default: [],
    },
    validFrom: Date,
    validUntil: Date, // Exclusive. Empty = no end.
    // Stopped early: terms that start on or after this are not covered.
    endedFrom: Date,
    idempotencyKey: { type: String, trim: true }, // One request and one enrollment.
    referenceNumber: { type: String, trim: true }, // Number of the sponsor's letter.
    documentPath: { type: String, trim: true }, // Private upload path.
    status: {
      type: String,
      enum: ["submitted", "approved", "rejected"],
      default: "submitted",
    },
    decidedAt: Date,
    decidedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    decisionNote: { type: String, trim: true },
    endedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    endReason: { type: String, trim: true }, // Why it was stopped early.
    sourceSystem: { type: String, trim: true },
    externalId: { type: String, trim: true },
    importBatchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ImportBatchModel",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

// Sending the same request twice cannot create a second promise.
studentSponsorshipSchema.index(
  { tenantId: 1, idempotencyKey: 1 },
  {
    unique: true,
    partialFilterExpression: { idempotencyKey: { $type: "string" } },
  },
);
studentSponsorshipSchema.index({ tenantId: 1, sponsorId: 1, status: 1 });
studentSponsorshipSchema.index({ tenantId: 1, enrollmentId: 1, status: 1 });
studentSponsorshipSchema.index({ tenantId: 1, studentId: 1 });
studentSponsorshipSchema.index({ tenantId: 1, status: 1, createdAt: 1 });
studentSponsorshipSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

studentSponsorshipSchema.pre("validate", function () {
  const [field, filled] = {
    terms: ["academicTermIds", this.academicTermIds.length > 0],
    years: ["academicYearIds", this.academicYearIds.length > 0],
    dates: ["validFrom", Boolean(this.validFrom)],
  }[this.periodType] || ["periodType", true];
  if (!filled) this.invalidate(field, `${field} is required for this periodType`);
});

const StudentSponsorshipModel = mongoose.model("StudentSponsorshipModel", studentSponsorshipSchema);
module.exports = StudentSponsorshipModel;
