const mongoose = require("mongoose");
const { multilingualOptional } = require("../../utils/Language/multilingual");

// One enrollment applying for one award: degree audit, unit clearances,
// approval, and the conferral that completes the enrollment.
const graduationApplicationSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    // System-generated. Unique only when assigned so drafts may omit it;
    // controllers reject blank values.
    applicationNumber: { type: String, trim: true },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentModel",
    },
    enrollmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentProgramEnrollmentModel",
    },
    placementId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentProgramPlacementModel",
    },
    // Program awarding the degree; its isAwardDestination must be yes.
    awardProgramId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ProgramModel",
    },
    // Award level. An integrated BSc+MSc has one application per level.
    academicLevelId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicLevelModel",
    },
    curriculumVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CurriculumVersionModel",
    },
    academicPolicyVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicPolicyVersionModel",
    },
    graduationTermId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicTermModel",
    },
    // Name the student confirms for the certificate.
    certificateName: multilingualOptional,
    // Result of checking the curriculum and policy. Recalculated until approval.
    audit: {
      type: new mongoose.Schema(
        {
          evaluatedAt: Date,
          outcome: {
            type: String,
            enum: ["not_evaluated", "eligible", "not_eligible"],
            default: "not_evaluated",
          },
          requiredCredits: Number,
          earnedCredits: Number,
          requiredCgpa: Number,
          cgpa: Number,
          requiredMajorCgpa: Number,
          majorCgpa: Number,
          requirements: {
            type: [
              new mongoose.Schema(
                {
                  requirementId: mongoose.Schema.Types.ObjectId, // Embedded requirements._id; no ref.
                  outcome: {
                    type: String,
                    enum: ["passed", "recognized", "in_progress", "missing"],
                  },
                  // Proof: a passed grade or a recognized credit.
                  courseResultId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "CourseResultModel",
                  },
                  creditRecognitionId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "AcademicCreditRecognitionModel",
                  },
                },
                { _id: false },
              ),
            ],
            default: [],
          },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    // Sign-off from each unit the student must be clear with.
    clearances: {
      type: [
        new mongoose.Schema({
          clearanceType: {
            type: String,
            enum: [
              "department",
              "library",
              "finance",
              "housing",
              "registrar",
              "other",
            ],
          },
          organizationUnitId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "OrganizationUnitModel",
          },
          status: {
            type: String,
            enum: ["pending", "cleared", "blocked"],
            default: "pending",
          },
          holdId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "StudentHoldModel",
          }, // Hold behind a blocked clearance.
          clearedAt: Date,
          clearedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UserModel",
          },
          note: multilingualOptional,
        }),
      ],
      default: [],
    },
    workflowDefinitionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowDefinitionModel",
    },
    workflowInstanceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowInstanceModel",
    },
    // Final approval or rejection, after the clearances.
    decision: {
      type: new mongoose.Schema(
        {
          decidedAt: Date,
          decidedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UserModel",
          },
          note: multilingualOptional, // Explanation shown to the student.
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    // Filled when the degree is officially awarded. Conferral is a separate,
    // retriable step: a failure leaves the application approved.
    conferral: {
      type: new mongoose.Schema(
        {
          idempotencyKey: { type: String, trim: true },
          attempts: { type: Number, default: 0 },
          lastAttemptAt: Date,
          lastError: { type: String, trim: true },
          conferredAt: Date,
          conferredBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UserModel",
          },
          awardTitle: multilingualOptional, // Copied from Program.awardTitle.
          distinction: multilingualOptional, // Copied from the policy graduationRules.distinctions.
          finalCgpa: Number,
          // Given while a debt remains; the final one below replaces it.
          temporaryCertificateDocumentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "IssuedDocumentModel",
          },
          certificateDocumentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "IssuedDocumentModel",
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
        "rejected",
        "withdrawn",
        "conferred",
      ],
      default: "draft",
    },
    // "no" once rejected, withdrawn or replaced by a new application.
    current: { type: String, enum: ["yes", "no"], default: "yes" },
    previousApplicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "GraduationApplicationModel",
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

graduationApplicationSchema.index(
  { tenantId: 1, applicationNumber: 1 },
  {
    unique: true,
    partialFilterExpression: { applicationNumber: { $type: "string" } },
  },
);
// One live application per enrollment and award level.
graduationApplicationSchema.index(
  { tenantId: 1, enrollmentId: 1, academicLevelId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      current: "yes",
      enrollmentId: { $type: "objectId" },
    },
  },
);
graduationApplicationSchema.index({
  tenantId: 1,
  graduationTermId: 1,
  status: 1,
});
graduationApplicationSchema.index({
  tenantId: 1,
  awardProgramId: 1,
  status: 1,
});
graduationApplicationSchema.index({ tenantId: 1, studentId: 1, status: 1 });
// Each unit's clearance queue.
graduationApplicationSchema.index({
  tenantId: 1,
  "clearances.organizationUnitId": 1,
  "clearances.status": 1,
});
graduationApplicationSchema.index(
  { tenantId: 1, workflowInstanceId: 1 },
  {
    unique: true,
    partialFilterExpression: { workflowInstanceId: { $type: "objectId" } },
  },
);
graduationApplicationSchema.index(
  { tenantId: 1, "conferral.idempotencyKey": 1 },
  {
    unique: true,
    partialFilterExpression: {
      "conferral.idempotencyKey": { $type: "string" },
    },
  },
);
graduationApplicationSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const GraduationApplicationModel = mongoose.model(
  "GraduationApplicationModel",
  graduationApplicationSchema,
);
module.exports = GraduationApplicationModel;
