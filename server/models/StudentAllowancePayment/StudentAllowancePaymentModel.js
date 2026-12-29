const mongoose = require("mongoose");
const { notNegative } = require("../../utils/notNegative");
const { monthStart } = require("../../utils/monthStart");

// One student's cash allowance for one month. Separate from Payment, because
// it is money the university gives and it belongs to no invoice.
const studentAllowancePaymentSchema = new mongoose.Schema(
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
    serviceChoiceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentServiceChoiceModel",
      required: true,
    },
    // The cost for the same month. It is pending until this is paid.
    serviceCostId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentServiceCostModel",
      required: true,
    },
    month: { type: Date, required: true, validate: monthStart }, // First day, UTC.
    amount: {
      type: mongoose.Schema.Types.Decimal128,
      required: true,
      validate: notNegative,
    },
    currency: { type: String, trim: true, uppercase: true, default: "ETB" },
    // Copied from the choice. Private; hidden from normal queries.
    payoutAccount: {
      type: new mongoose.Schema(
        {
          provider: { type: String, trim: true, lowercase: true },
          accountName: { type: String, trim: true },
          accountNumber: { type: String, trim: true },
        },
        { _id: false },
      ),
      default: undefined,
      select: false,
    },
    provider: { type: String, trim: true, lowercase: true },
    providerReference: { type: String, trim: true }, // Transaction number given by the bank.
    // failed may be approved again. returned = the bank sent paid money back.
    status: {
      type: String,
      enum: ["calculated", "approved", "paid", "failed", "cancelled", "returned"],
      default: "calculated",
    },
    approvedAt: Date,
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    paidAt: Date,
    statusReason: { type: String, trim: true }, // Why it failed, was cancelled or returned.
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

studentAllowancePaymentSchema.index(
  { tenantId: 1, serviceCostId: 1 },
  { unique: true },
);
studentAllowancePaymentSchema.index({ tenantId: 1, month: 1, status: 1 });
studentAllowancePaymentSchema.index({ tenantId: 1, studentId: 1, month: -1 });
studentAllowancePaymentSchema.index(
  { tenantId: 1, provider: 1, providerReference: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: "paid",
      provider: { $type: "string" },
      providerReference: { $type: "string" },
    },
  },
);

studentAllowancePaymentSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const StudentAllowancePaymentModel = mongoose.model("StudentAllowancePaymentModel", studentAllowancePaymentSchema);
module.exports = StudentAllowancePaymentModel;
