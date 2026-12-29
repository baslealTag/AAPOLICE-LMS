const mongoose = require("mongoose");
const { appendOnly } = require("../../utils/appendOnly");
const { multilingualOptional } = require("../../utils/Language/multilingual");

// One line in a student's account statement. Append-only: lines are never
// edited or deleted. A mistake is corrected by a second, opposite line.
const studentAccountTransactionSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    // Always set. An applicant's charges get their lines when the Student is
    // created, because the sequence below is counted per student.
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentModel",
    },
    // null = the ordinary account (invoices). Set = that cost-sharing debt.
    // Each account, a sponsor's included, has its own balanceAfter; the
    // sequence is shared.
    costSharingAccountId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentCostSharingAccountModel",
      default: null,
    },
    // Set = what this sponsor owes for the student, not what the student owes.
    sponsorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SponsorModel",
      default: null,
    },
    // The service cost behind a cost-sharing charge.
    serviceCostId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentServiceCostModel",
    },
    enrollmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentProgramEnrollmentModel",
    },
    academicTermId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicTermModel",
    },
    currency: { type: String, trim: true, uppercase: true, default: "ETB" },
    sequence: Number, // 1, 2, ... per student and currency.
    entryType: {
      type: String,
      enum: [
        "opening_balance",
        "charge",
        "discount",
        "waiver", // Cost-sharing debt forgiven by an approved decision.
        "penalty",
        "payment",
        "refund",
        "adjustment",
        "reversal",
      ],
    },
    // debit = the student owes more; credit = the student owes less.
    direction: { type: String, enum: ["debit", "credit"] },
    amount: mongoose.Schema.Types.Decimal128, // Always positive.
    balanceAfter: mongoose.Schema.Types.Decimal128, // Positive = student owes; negative = student has credit.
    description: multilingualOptional,
    reason: { type: String, trim: true }, // Staff explanation of a waiver, adjustment or reversal.
    invoiceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentInvoiceModel",
    },
    paymentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PaymentModel",
    },
    // Set on a reversal: the line it cancels.
    reversesTransactionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentAccountTransactionModel",
    },
    workflowInstanceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowInstanceModel",
    }, // Approval of a manual adjustment.
    idempotencyKey: { type: String, trim: true },
    postedAt: { type: Date, default: Date.now },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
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

// Also stops two simultaneous postings from using the same balance.
studentAccountTransactionSchema.index(
  { tenantId: 1, studentId: 1, currency: 1, sequence: 1 },
  { unique: true },
);
studentAccountTransactionSchema.index(
  { tenantId: 1, idempotencyKey: 1 },
  {
    unique: true,
    partialFilterExpression: { idempotencyKey: { $type: "string" } },
  },
);
// A line can be reversed only once.
studentAccountTransactionSchema.index(
  { tenantId: 1, reversesTransactionId: 1 },
  {
    unique: true,
    partialFilterExpression: { reversesTransactionId: { $type: "objectId" } },
  },
);
studentAccountTransactionSchema.index({ tenantId: 1, invoiceId: 1 });
studentAccountTransactionSchema.index({ tenantId: 1, paymentId: 1 });
studentAccountTransactionSchema.index({
  tenantId: 1,
  academicTermId: 1,
  entryType: 1,
});
studentAccountTransactionSchema.index({ tenantId: 1, postedAt: -1 });
studentAccountTransactionSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

studentAccountTransactionSchema.index({
  tenantId: 1,
  costSharingAccountId: 1,
  sequence: -1,
});
studentAccountTransactionSchema.index({ tenantId: 1, sponsorId: 1, postedAt: -1 });
appendOnly(studentAccountTransactionSchema, "A ledger line");

const StudentAccountTransactionModel = mongoose.model(
  "StudentAccountTransactionModel",
  studentAccountTransactionSchema,
);
module.exports = StudentAccountTransactionModel;
