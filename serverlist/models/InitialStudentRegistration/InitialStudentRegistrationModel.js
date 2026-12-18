const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");

const initialStudentRegistrationSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    // The admitted application whose offer the applicant accepted (controller check).
    admissionApplicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AdmissionApplicationModel",
    },
    // Same campaign revision and the embedded initial_registration window.
    campaignId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RegistrationCampaignModel",
    },
    campaignWindowId: mongoose.Schema.Types.ObjectId,
    registrationExceptionRequestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RegistrationExceptionRequestModel",
    },
    personId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PersonModel",
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    // Accepted academic placement; versions are pinned when registration is approved.
    placement: {
      type: new mongoose.Schema(
        {
          programId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "ProgramModel",
          },
          academicLevelId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "AcademicLevelModel",
          },
          studyModeId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "StudyModeModel",
          },
          campusId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "OrganizationUnitModel",
          },
          cohortId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "CohortModel",
          },
          curriculumVersionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "CurriculumVersionModel",
          },
          academicPolicyVersionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "AcademicPolicyVersionModel",
          },
          pathwayVersionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "ProgramPathwayVersionModel",
          },
          enrollmentGroupId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "StudentEnrollmentGroupModel",
          },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    identityVerification: {
      type: new mongoose.Schema(
        {
          status: {
            type: String,
            enum: ["pending", "verified", "failed"],
            default: "pending",
          },
          method: { type: String, enum: ["fayda", "document", "in_person"] },
          verifiedAt: Date,
          verifiedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UserModel",
          },
          // Private upload paths.
          documentPaths: {
            type: [{ type: String, trim: true }],
            default: [],
          },
          note: multilingualOptional,
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    // Copied from configuration at creation so later configuration edits do not
    // change a registration already in progress.
    steps: {
      type: [
        new mongoose.Schema(
          {
            // Stable step code; unique within this registration (controller check).
            code: { type: String, trim: true, lowercase: true },
            name: multilingualRequired,
            required: { type: String, enum: ["yes", "no"], default: "yes" },
            status: {
              type: String,
              enum: ["pending", "completed", "waived", "not_applicable"],
              default: "pending",
            },
            completedAt: Date,
            completedBy: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "UserModel",
            },
            note: multilingualOptional,
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    formSubmissionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FormSubmissionModel",
    },
    // Same retry shape as AdmissionApplicationModel.
    reviewAssignment: {
      type: new mongoose.Schema(
        {
          state: {
            type: String,
            enum: ["not_required", "awaiting_assignment", "assigned"],
            default: "awaiting_assignment",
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
    // Records created or reused when registration is finalized.
    result: {
      type: new mongoose.Schema(
        {
          studentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "StudentModel",
          },
          studentIdentifierId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "StudentIdentifierModel",
          },
          enrollmentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "StudentProgramEnrollmentModel",
          },
          placementId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "StudentProgramPlacementModel",
          },
          tenantMembershipId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "TenantMembershipModel",
          },
          // "yes" when an existing tenant student profile was linked.
          reusedStudent: { type: String, enum: ["yes", "no"] },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    // Retries with the same key return the stored result and never duplicate records.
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
        "completed",
        "rejected",
        "cancelled",
      ],
      default: "draft",
    },
    // "no" once a resubmission supersedes this attempt.
    current: { type: String, enum: ["yes", "no"], default: "yes" },
    previousRegistrationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "InitialStudentRegistrationModel",
    },
    submittedAt: Date,
    completedAt: Date,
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

// One live registration attempt per admitted application.
initialStudentRegistrationSchema.index(
  { tenantId: 1, admissionApplicationId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      current: "yes",
      admissionApplicationId: { $type: "objectId" },
    },
  },
);
// Idempotency keys and enrollment results are unique only when populated.
initialStudentRegistrationSchema.index(
  { tenantId: 1, "finalization.idempotencyKey": 1 },
  {
    unique: true,
    partialFilterExpression: {
      "finalization.idempotencyKey": { $type: "string" },
    },
  },
);
initialStudentRegistrationSchema.index(
  { tenantId: 1, "result.enrollmentId": 1 },
  {
    unique: true,
    partialFilterExpression: { "result.enrollmentId": { $type: "objectId" } },
  },
);
initialStudentRegistrationSchema.index({
  tenantId: 1,
  campaignId: 1,
  campaignWindowId: 1,
  status: 1,
});
initialStudentRegistrationSchema.index({ tenantId: 1, personId: 1 });
initialStudentRegistrationSchema.index({
  tenantId: 1,
  "placement.programId": 1,
  status: 1,
});
initialStudentRegistrationSchema.index({
  tenantId: 1,
  "reviewAssignment.state": 1,
  status: 1,
});
initialStudentRegistrationSchema.index(
  { tenantId: 1, workflowInstanceId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      workflowInstanceId: { $type: "objectId" },
    },
  },
);
initialStudentRegistrationSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const InitialStudentRegistrationModel = mongoose.model(
  "InitialStudentRegistrationModel",
  initialStudentRegistrationSchema,
);
module.exports = InitialStudentRegistrationModel;
