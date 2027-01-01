const mongoose = require("mongoose");
const { multilingualOptional } = require("../../utils/Language/multilingual");
const { wholeNumber } = require("../../utils/wholeNumber");

const isCertificate = function () {
  return ["temporary_certificate", "degree_certificate"].includes(
    this.documentType,
  );
};

// A request for an official document such as a transcript, from asking to
// delivery. The document itself is an IssuedDocument created after approval.
const documentIssuanceRequestSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    // System-generated. Unique only when assigned so drafts may omit it;
    // controllers reject blank values.
    requestNumber: { type: String, trim: true },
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
    // Same values as IssuedDocument.documentType, such as cumulative_transcript.
    documentType: { type: String, trim: true, lowercase: true, required: true },
    // Only for documents about one term, such as a semester transcript.
    academicTermId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicTermModel",
    },
    // Certificates only. An integrated BSc+MSc enrollment has one graduation per
    // award level, so the enrollment alone does not say which certificate.
    graduationApplicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "GraduationApplicationModel",
      required: isCertificate,
    },
    copyType: {
      type: String,
      enum: ["official", "student_copy"],
      default: "official",
    },
    language: {
      type: String,
      enum: ["en", "am", "bilingual"],
      default: "en",
    },
    copies: { type: Number, min: 1, default: 1, validate: wholeNumber },
    purpose: {
      type: String,
      enum: [
        "employment",
        "further_study",
        "scholarship",
        "visa",
        "personal",
        "other",
      ],
    },
    purposeNote: multilingualOptional,
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
      required: true,
    },
    // "yes" when someone else asks for the student; consent is then required.
    onBehalfOf: { type: String, enum: ["yes", "no"], default: "no" },
    // Private upload paths: consent letter, identity document.
    attachmentPaths: {
      type: [{ type: String, trim: true }],
      default: [],
    },
    delivery: {
      type: new mongoose.Schema(
        {
          method: {
            type: String,
            enum: ["pickup", "download", "email", "post", "institution"],
            default: "pickup",
          },
          recipientName: { type: String, trim: true },
          institutionName: { type: String, trim: true },
          email: { type: String, trim: true, lowercase: true },
          address: { type: String, trim: true },
          trackingNumber: { type: String, trim: true },
          deliveredAt: Date,
          deliveredBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UserModel",
          },
          receivedBy: { type: String, trim: true }, // Person who collected it.
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    // Last check for holds, debts and unapproved grades. Checked again at issuance.
    eligibility: {
      type: new mongoose.Schema(
        {
          checkedAt: Date,
          outcome: {
            type: String,
            enum: ["not_checked", "eligible", "blocked"],
            default: "not_checked",
          },
          blockingHoldIds: {
            type: [
              {
                type: mongoose.Schema.Types.ObjectId,
                ref: "StudentHoldModel",
              },
            ],
            default: [],
          },
          reasons: { type: [{ type: String, trim: true }], default: [] },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    // Fee for this request; empty when the document is free.
    invoiceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentInvoiceModel",
    },
    workflowDefinitionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowDefinitionModel",
    },
    workflowInstanceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowInstanceModel",
    },
    // Creating the document is a separate, retriable step.
    issuance: {
      type: new mongoose.Schema(
        {
          idempotencyKey: { type: String, trim: true },
          attempts: { type: Number, default: 0 },
          lastAttemptAt: Date,
          lastError: { type: String, trim: true },
          // New, or the current document when nothing changed: then only another
          // IssuedDocumentRender is made.
          issuedDocumentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "IssuedDocumentModel",
          },
          issuedAt: Date,
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    status: {
      type: String,
      enum: [
        "draft",
        "submitted",
        "awaiting_payment",
        "under_review",
        "approved",
        "issued",
        "delivered",
        "rejected",
        "cancelled",
      ],
      default: "draft",
    },
    submittedAt: Date,
    rejectionReason: multilingualOptional,
    cancelledAt: Date,
    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    cancellationReason: multilingualOptional,
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

documentIssuanceRequestSchema.index(
  { tenantId: 1, requestNumber: 1 },
  {
    unique: true,
    partialFilterExpression: { requestNumber: { $type: "string" } },
  },
);
documentIssuanceRequestSchema.index({
  tenantId: 1,
  studentId: 1,
  documentType: 1,
  createdAt: -1,
});
documentIssuanceRequestSchema.index({
  tenantId: 1,
  status: 1,
  submittedAt: 1,
});
documentIssuanceRequestSchema.index({ tenantId: 1, invoiceId: 1 });
documentIssuanceRequestSchema.index({
  tenantId: 1,
  "issuance.issuedDocumentId": 1,
});
documentIssuanceRequestSchema.index(
  { tenantId: 1, workflowInstanceId: 1 },
  {
    unique: true,
    partialFilterExpression: { workflowInstanceId: { $type: "objectId" } },
  },
);
documentIssuanceRequestSchema.index(
  { tenantId: 1, "issuance.idempotencyKey": 1 },
  {
    unique: true,
    partialFilterExpression: {
      "issuance.idempotencyKey": { $type: "string" },
    },
  },
);

const DocumentIssuanceRequestModel = mongoose.model(
  "DocumentIssuanceRequestModel",
  documentIssuanceRequestSchema,
);
module.exports = DocumentIssuanceRequestModel;
