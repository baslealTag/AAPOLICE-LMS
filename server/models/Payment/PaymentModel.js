const mongoose = require("mongoose");
const { multilingualOptional } = require("../../utils/Language/multilingual");

// Money received from, or refunded to, a student. One payment may settle
// several invoices. A confirmed payment is never edited; it is reversed.
const paymentSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    // System-generated receipt number. Unique only when assigned;
    // controllers reject blank values.
    paymentNumber: { type: String, trim: true },
    direction: {
      type: String,
      enum: ["incoming", "refund"],
      default: "incoming",
    },
    // The person the money is for. Empty only when one sponsor payment covers
    // several students; the allocations then name each student's invoice.
    personId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PersonModel",
      required: function () {
        return !["sponsor", "government"].includes(this.payerType);
      },
    },
    // Also empty while an applicant has no Student record yet.
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentModel",
    },
    payerType: {
      type: String,
      enum: ["student", "family", "sponsor", "government", "other"],
      default: "student",
    },
    payerName: { type: String, trim: true },
    // A registered sponsor. The payment then has no studentId: money it has not
    // allocated belongs to the sponsor, never to a student.
    sponsorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SponsorModel",
    },
    method: {
      type: String,
      enum: [
        "bank_transfer",
        "bank_deposit",
        "mobile_money",
        "card",
        "cash",
        "cheque",
        "other",
      ],
    },
    provider: { type: String, trim: true, lowercase: true }, // cbe, telebirr
    providerReference: { type: String, trim: true }, // Transaction number given by the provider.
    currency: { type: String, trim: true, uppercase: true, default: "ETB" },
    amount: mongoose.Schema.Types.Decimal128, // Always positive, refunds included.
    paidAt: Date, // When the payer paid, not when staff recorded it.
    // Set when the whole payment repays a cost-sharing debt. It then has no
    // allocations.
    costSharingAccountId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentCostSharingAccountModel",
    },
    // How the amount is split. Each part names an invoice, or in a sponsor's
    // payment a cost-sharing debt.
    allocations: {
      type: [
        new mongoose.Schema({
          invoiceId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "StudentInvoiceModel",
          },
          costSharingAccountId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "StudentCostSharingAccountModel",
          },
          amount: mongoose.Schema.Types.Decimal128,
          allocatedAt: Date,
          allocatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UserModel",
          },
        }),
      ],
      default: [],
    },
    // Amount minus allocations: credit of the student, or of the sponsor.
    // System-calculated.
    unallocatedAmount: {
      type: mongoose.Schema.Types.Decimal128,
      default: 0,
    },
    // Private upload paths: bank slip, screenshot.
    evidencePaths: {
      type: [{ type: String, trim: true }],
      default: [],
    },
    // Check against the bank or provider before the money counts.
    verification: {
      type: new mongoose.Schema(
        {
          method: { type: String, enum: ["automatic", "manual"] },
          verifiedAt: Date,
          verifiedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UserModel",
          },
          note: { type: String, trim: true },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    // direction refund only: the payment being returned.
    refundOfPaymentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PaymentModel",
    },
    refundReason: multilingualOptional,
    // direction refund only: bank or mobile account to pay into, at the bank
    // named by provider. Private; hidden from normal queries.
    refundAccount: {
      type: new mongoose.Schema(
        {
          accountName: { type: String, trim: true },
          accountNumber: { type: String, trim: true },
        },
        { _id: false },
      ),
      default: undefined,
      select: false,
    },
    workflowInstanceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowInstanceModel",
    }, // Refund approval.
    receiptDocumentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "IssuedDocumentModel",
    },
    idempotencyKey: { type: String, trim: true },
    status: {
      type: String,
      enum: ["pending", "confirmed", "rejected", "cancelled", "reversed"],
      default: "pending",
    },
    // "yes" while this record holds its provider reference. The service sets
    // "no" when it is rejected, cancelled or reversed, so the same reference
    // can be recorded again correctly.
    current: { type: String, enum: ["yes", "no"], default: "yes" },
    confirmedAt: Date,
    reversedAt: Date,
    reversedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    // Why it was rejected, cancelled or reversed.
    statusReason: multilingualOptional,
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

paymentSchema.index(
  { tenantId: 1, paymentNumber: 1 },
  {
    unique: true,
    partialFilterExpression: { paymentNumber: { $type: "string" } },
  },
);
// The same bank or telebirr transaction cannot count twice.
paymentSchema.index(
  { tenantId: 1, provider: 1, providerReference: 1 },
  {
    unique: true,
    partialFilterExpression: {
      current: "yes",
      provider: { $type: "string" },
      providerReference: { $type: "string" },
    },
  },
);
paymentSchema.index(
  { tenantId: 1, idempotencyKey: 1 },
  {
    unique: true,
    partialFilterExpression: { idempotencyKey: { $type: "string" } },
  },
);
paymentSchema.index({ tenantId: 1, studentId: 1, status: 1, paidAt: -1 });
paymentSchema.index({ tenantId: 1, sponsorId: 1, status: 1 });
paymentSchema.index({ tenantId: 1, personId: 1, status: 1 });
paymentSchema.index({ tenantId: 1, "allocations.invoiceId": 1 });
paymentSchema.index({ tenantId: 1, status: 1, createdAt: 1 });
paymentSchema.index({ tenantId: 1, refundOfPaymentId: 1 });
paymentSchema.index(
  { tenantId: 1, workflowInstanceId: 1 },
  {
    unique: true,
    partialFilterExpression: { workflowInstanceId: { $type: "objectId" } },
  },
);
paymentSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const PaymentModel = mongoose.model("PaymentModel", paymentSchema);
module.exports = PaymentModel;
