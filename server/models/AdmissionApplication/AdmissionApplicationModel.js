const mongoose = require("mongoose");
const { multilingualOptional } = require("../../utils/Language/multilingual");

const admissionApplicationSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    // System-generated. Unique only when assigned so drafts may omit it;
    // controllers reject blank values.
    applicationNumber: {
      type: String,
      trim: true,
    },
    // Exact initial campaign revision and its embedded application window.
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
    applicantUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    submittedOnBehalfBy: {
      // Staff actor when an administrator files the application for the applicant.
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    cohortId: {
      // Intake applied for; it must be inside the campaign scope (controller check).
      type: mongoose.Schema.Types.ObjectId,
      ref: "CohortModel",
    },
    // Ranked program choices. Each entry's automatic _id is named by the decision.
    choices: {
      type: [
        new mongoose.Schema({
          preference: Number, // 1 = first choice; unique per application (controller check).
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
        }),
      ],
      default: [],
    },
    qualifications: {
      type: [
        new mongoose.Schema(
          {
            type: {
              type: String,
              enum: [
                "secondary_certificate",
                "national_exam",
                "diploma",
                "degree",
                "other",
              ],
            },
            institutionName: multilingualOptional,
            // Exam registration or certificate number.
            referenceNumber: { type: String, trim: true },
            score: Number,
            maximumScore: Number,
            completedAt: Date,
            // Private upload paths.
            documentPaths: {
              type: [{ type: String, trim: true }],
              default: [],
            },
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
    // Retry state when no review group can currently take the request.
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
    decision: {
      type: new mongoose.Schema(
        {
          outcome: {
            type: String,
            enum: ["none", "admitted", "waitlisted", "rejected"],
            default: "none",
          },
          // Embedded choices._id; no ref.
          admittedChoiceId: mongoose.Schema.Types.ObjectId,
          decidedAt: Date,
          decidedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UserModel",
          },
          note: multilingualOptional,
          offerExpiresAt: Date,
          applicantResponse: {
            type: String,
            enum: ["pending", "accepted", "declined"],
            default: "pending",
          },
          respondedAt: Date,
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
        "admitted",
        "waitlisted",
        "rejected",
        "withdrawn",
        "cancelled",
      ],
      default: "draft",
    },
    // "no" once a resubmission supersedes this attempt.
    current: { type: String, enum: ["yes", "no"], default: "yes" },
    previousApplicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AdmissionApplicationModel",
    },
    submittedAt: Date,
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

// System-generated numbers are unique once a String is assigned; controllers
// must reject blank values because a partial index cannot check content.
admissionApplicationSchema.index(
  { tenantId: 1, applicationNumber: 1 },
  {
    unique: true,
    partialFilterExpression: {
      applicationNumber: { $type: "string" },
    },
  },
);
// One live application per person per campaign revision. Drafts missing either
// reference are outside the live-application rule.
admissionApplicationSchema.index(
  { tenantId: 1, campaignId: 1, personId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      current: "yes",
      campaignId: { $type: "objectId" },
      personId: { $type: "objectId" },
    },
  },
);
admissionApplicationSchema.index({
  tenantId: 1,
  campaignId: 1,
  campaignWindowId: 1,
  status: 1,
  submittedAt: -1,
});
admissionApplicationSchema.index({ tenantId: 1, personId: 1, createdAt: -1 });
admissionApplicationSchema.index({ tenantId: 1, applicantUserId: 1 });
admissionApplicationSchema.index({ tenantId: 1, cohortId: 1, status: 1 });
admissionApplicationSchema.index({
  tenantId: 1,
  "choices.programId": 1,
  status: 1,
});
admissionApplicationSchema.index({
  tenantId: 1,
  "reviewAssignment.state": 1,
  status: 1,
});
admissionApplicationSchema.index(
  { tenantId: 1, workflowInstanceId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      workflowInstanceId: { $type: "objectId" },
    },
  },
);
admissionApplicationSchema.index({ tenantId: 1, previousApplicationId: 1 });
admissionApplicationSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const AdmissionApplicationModel = mongoose.model(
  "AdmissionApplicationModel",
  admissionApplicationSchema,
);
module.exports = AdmissionApplicationModel;
