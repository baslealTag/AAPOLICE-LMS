const mongoose = require("mongoose");
const { monthStart } = require("../../utils/monthStart");

// A student's choice between university meals and a monthly cash allowance.
// A student who takes the cash is called a nonCafe student.
// The newest approved choice that has started is in force, so a month can
// never have both.
const studentServiceChoiceSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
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
    service: { type: String, enum: ["meal"], default: "meal" },
    choice: {
      type: String,
      enum: ["in_kind", "nonCafe", "not_used"],
      required: true,
    },
    // First day of a month, UTC.
    effectiveFrom: { type: Date, required: true, validate: monthStart },
    // nonCafe only. Private; hidden from normal queries.
    payoutAccount: {
      type: new mongoose.Schema(
        {
          provider: { type: String, trim: true, lowercase: true }, // cbe, telebirr
          accountName: { type: String, trim: true },
          accountNumber: { type: String, trim: true },
        },
        { _id: false },
      ),
      default: undefined,
      select: false,
    },
    status: {
      type: String,
      enum: ["submitted", "approved", "rejected", "cancelled"],
      default: "submitted",
    },
    decidedAt: Date,
    decidedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    decisionNote: { type: String, trim: true },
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

// One approved choice can start in a month.
studentServiceChoiceSchema.index(
  { tenantId: 1, enrollmentId: 1, service: 1, effectiveFrom: 1 },
  { unique: true, partialFilterExpression: { status: "approved" } },
);
studentServiceChoiceSchema.index({ tenantId: 1, status: 1, createdAt: 1 });

studentServiceChoiceSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const StudentServiceChoiceModel = mongoose.model("StudentServiceChoiceModel", studentServiceChoiceSchema);
module.exports = StudentServiceChoiceModel;
