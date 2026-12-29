const mongoose = require("mongoose");
const { notNegative } = require("../../utils/notNegative");

// One student's cost-sharing agreement and debt for one program enrollment.
// StudentAccountTransaction lines prove the balance; totals are a copy.
const studentCostSharingAccountSchema = new mongoose.Schema(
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
    // Policy the account was opened under. Each cost keeps its own version.
    financialPolicyVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FinancialPolicyVersionModel",
      required: true,
    },
    agreement: {
      type: new mongoose.Schema(
        {
          status: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "pending",
          },
          signedAt: Date,
          documentPath: { type: String, trim: true }, // Private upload path.
          decidedAt: Date,
          decidedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UserModel",
          },
          note: { type: String, trim: true },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    currency: { type: String, trim: true, uppercase: true, default: "ETB" },
    // System-calculated after every posting.
    totals: {
      type: new mongoose.Schema(
        {
          // What the services cost, and the two parts of that cost.
          serviceCost: {
            type: mongoose.Schema.Types.Decimal128,
            default: 0,
            validate: notNegative,
          },
          governmentFunded: {
            type: mongoose.Schema.Types.Decimal128,
            default: 0,
            validate: notNegative,
          },
          studentObligation: {
            type: mongoose.Schema.Types.Decimal128,
            default: 0,
            validate: notNegative,
          },
          // Debt brought from the records used before this system.
          opening: {
            type: mongoose.Schema.Types.Decimal128,
            default: 0,
            validate: notNegative,
          },
          // Changes to the obligation.
          repaid: {
            type: mongoose.Schema.Types.Decimal128,
            default: 0,
            validate: notNegative,
          },
          waived: {
            type: mongoose.Schema.Types.Decimal128,
            default: 0,
            validate: notNegative,
          },
          adjusted: { type: mongoose.Schema.Types.Decimal128, default: 0 }, // May be negative.
          // opening + studentObligation + adjusted - repaid - waived
          balance: {
            type: mongoose.Schema.Types.Decimal128,
            default: 0,
            validate: notNegative,
          },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    // accruing = studying; due = left study with a balance; settled = left
    // study and owes nothing. cancelled = opened by mistake.
    status: {
      type: String,
      enum: ["accruing", "due", "settled", "cancelled"],
      default: "accruing",
    },
    endReason: {
      type: String,
      enum: ["graduated", "withdrawn", "dismissed", "transferred", "other"],
    },
    endedAt: Date,
    dueAt: Date, // endedAt plus the policy's graceMonths.
    settledAt: Date,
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

studentCostSharingAccountSchema.index(
  { tenantId: 1, enrollmentId: 1 },
  { unique: true },
);
studentCostSharingAccountSchema.index({ tenantId: 1, studentId: 1 });
studentCostSharingAccountSchema.index({ tenantId: 1, status: 1, dueAt: 1 });
studentCostSharingAccountSchema.index({
  tenantId: 1,
  "agreement.status": 1,
  createdAt: 1,
});

studentCostSharingAccountSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const StudentCostSharingAccountModel = mongoose.model("StudentCostSharingAccountModel", studentCostSharingAccountSchema);
module.exports = StudentCostSharingAccountModel;
