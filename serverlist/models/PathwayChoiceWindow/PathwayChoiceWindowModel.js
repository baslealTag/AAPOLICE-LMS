const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");

const pathwayChoiceWindowSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    code: { type: String, trim: true, lowercase: true },
    name: multilingualRequired,
    description: multilingualOptional,
    organizationUnitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
    },
    entryProgramId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ProgramModel",
    },
    decisionProgramId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ProgramModel",
    },
    pathwayVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ProgramPathwayVersionModel",
    },
    formDefinitionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FormDefinitionModel",
    },
    // Definition used to approve publishing this window.
    approvalWorkflowDefinitionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowDefinitionModel",
    },
    // Definition used when a student's ranked preferences require approval.
    choiceWorkflowDefinitionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowDefinitionModel",
    },
    audience: {
      type: String,
      enum: ["cohort", "single_student"],
      default: "cohort",
    },
    cohortIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "CohortModel" }],
      default: [],
    },
    // Explicit exceptions for cohort windows; inactive enrollments are filtered separately.
    excludedEnrollments: {
      type: [
        new mongoose.Schema(
          {
            enrollmentId: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "StudentProgramEnrollmentModel",
            },
            reason: multilingualOptional,
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    targetEnrollmentId: {
      // This is the single student for a single-student window.
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentProgramEnrollmentModel",
    },
    opensAt: Date,
    closesAt: Date,
    options: {
      type: [
        new mongoose.Schema({
          pathwayId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "ProgramPathwayModel",
          },
          programId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "ProgramModel",
          },
          displayOrder: Number,
          capacity: Number,
        }),
      ],
      default: [],
    },
    // Publication is authorized by this instance, including late single-student windows.
    approvalWorkflowInstanceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowInstanceModel",
    },
    status: {
      type: String,
      enum: [
        "draft",
        "pending_approval",
        "published",
        "closed",
        "cancelled",
        "rejected",
      ],
      default: "draft",
    },
    publishedAt: Date,
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

pathwayChoiceWindowSchema.index({ tenantId: 1, code: 1 }, { unique: true });
pathwayChoiceWindowSchema.index(
  { tenantId: 1, approvalWorkflowInstanceId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      approvalWorkflowInstanceId: { $type: "objectId" },
    },
  },
);
pathwayChoiceWindowSchema.index({
  tenantId: 1,
  status: 1,
  opensAt: 1,
  closesAt: 1,
});
pathwayChoiceWindowSchema.index({
  tenantId: 1,
  targetEnrollmentId: 1,
  status: 1,
});
pathwayChoiceWindowSchema.index({
  tenantId: 1,
  cohortIds: 1,
  status: 1,
});

const PathwayChoiceWindowModel = mongoose.model(
  "PathwayChoiceWindowModel",
  pathwayChoiceWindowSchema,
);
module.exports = PathwayChoiceWindowModel;
