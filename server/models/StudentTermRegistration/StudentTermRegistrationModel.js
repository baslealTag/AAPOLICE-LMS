const mongoose = require("mongoose");

// One program enrollment registering for one actual term. classGroupId is
// also the student's class-group membership for the term.
const studentTermRegistrationSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    enrollmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentProgramEnrollmentModel",
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentModel",
    },
    academicTermId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicTermModel",
    },
    campaignId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RegistrationCampaignModel",
    },
    campaignWindowId: mongoose.Schema.Types.ObjectId, // Embedded term_registration window.
    registrationExceptionRequestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RegistrationExceptionRequestModel",
    },
    placementId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentProgramPlacementModel",
    },
    curriculumVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CurriculumVersionModel",
    },
    academicPolicyVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicPolicyVersionModel",
    },
    classGroupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentClassGroupModel",
    },
    // Snapshot of the limit in force for this enrollment and term. Later policy
    // changes never rewrite it.
    creditLimit: {
      type: new mongoose.Schema(
        {
          minimumCredits: Number, // From the pinned policy's creditLoadRules.
          maximumCredits: Number,
          approvedMaximumCredits: { type: Number, default: null }, // Approved exception value.
          exceptionType: {
            type: String,
            enum: ["none", "underload", "overload"],
            default: "none",
          },
          exceptionWorkflowInstanceId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "WorkflowInstanceModel",
          },
          effectiveMaximumCredits: Number, // System-set.
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    formSubmissionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FormSubmissionModel",
    },
    reviewAssignment: {
      type: new mongoose.Schema(
        {
          state: {
            type: String,
            enum: ["not_required", "awaiting_assignment", "assigned"],
            default: "not_required",
          },
          attempts: { type: Number, default: 0 },
          lastAttemptAt: Date,
          lastFailureReason: { type: String, trim: true },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    workflowDefinitionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowDefinitionModel",
    },
    workflowInstanceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowInstanceModel",
    },
    // Last answer of the financial check. Checked again when confirming.
    financialCheck: {
      type: new mongoose.Schema(
        {
          checkedAt: Date,
          outcome: {
            type: String,
            enum: ["not_checked", "eligible", "blocked", "waived"],
            default: "not_checked",
          },
          financialPolicyVersionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "FinancialPolicyVersionModel",
          },
          priorBalance: mongoose.Schema.Types.Decimal128,
          // Still to pay of this term before it can be confirmed.
          currentTermDue: mongoose.Schema.Types.Decimal128,
          reasons: { type: [{ type: String, trim: true }], default: [] }, // Codes: prior_balance
          waivedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UserModel",
          },
          waiverReason: { type: String, trim: true },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    registeredCredits: { type: Number, default: 0 }, // System-calculated.
    currentSlipDocumentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "IssuedDocumentModel",
    },
    finalization: {
      type: new mongoose.Schema(
        {
          idempotencyKey: { type: String, trim: true },
          attempts: { type: Number, default: 0 },
          lastAttemptAt: Date,
          lastError: { type: String, trim: true },
          finalizedAt: Date,
          finalizedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UserModel",
          },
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
        "under_review",
        "approved",
        "finalizing",
        "registered",
        "rejected",
        "cancelled",
        "withdrawn",
      ],
      default: "draft",
    },
    current: { type: String, enum: ["yes", "no"], default: "yes" },
    previousRegistrationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentTermRegistrationModel",
    },
    submittedAt: Date,
    registeredAt: Date,
    withdrawnAt: Date,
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

studentTermRegistrationSchema.index(
  { tenantId: 1, enrollmentId: 1, academicTermId: 1 },
  { unique: true, partialFilterExpression: { current: "yes" } },
);
studentTermRegistrationSchema.index({
  tenantId: 1,
  academicTermId: 1,
  status: 1,
});
studentTermRegistrationSchema.index({
  tenantId: 1,
  classGroupId: 1,
  status: 1,
});
studentTermRegistrationSchema.index({
  tenantId: 1,
  campaignId: 1,
  campaignWindowId: 1,
  status: 1,
});
studentTermRegistrationSchema.index({
  tenantId: 1,
  studentId: 1,
  academicTermId: 1,
});
studentTermRegistrationSchema.index({
  tenantId: 1,
  "reviewAssignment.state": 1,
  status: 1,
});
studentTermRegistrationSchema.index(
  { tenantId: 1, "finalization.idempotencyKey": 1 },
  {
    unique: true,
    partialFilterExpression: {
      "finalization.idempotencyKey": { $type: "string" },
    },
  },
);
studentTermRegistrationSchema.index(
  { tenantId: 1, workflowInstanceId: 1 },
  {
    unique: true,
    partialFilterExpression: { workflowInstanceId: { $type: "objectId" } },
  },
);
studentTermRegistrationSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const StudentTermRegistrationModel = mongoose.model(
  "StudentTermRegistrationModel",
  studentTermRegistrationSchema,
);
module.exports = StudentTermRegistrationModel;
