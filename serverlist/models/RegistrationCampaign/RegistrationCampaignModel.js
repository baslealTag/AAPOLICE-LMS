const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");

const registrationCampaignSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    code: { type: String, trim: true, lowercase: true },
    version: { type: Number, default: 1 },
    name: multilingualRequired,
    description: multilingualOptional,
    purpose: { type: String, enum: ["initial", "periodic"] },
    organizationUnitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
    },
    // Required by controllers for periodic registration, not inferred from intake.
    academicTermId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicTermModel",
    },
    cohortIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "CohortModel" }],
      default: [],
    },
    programIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "ProgramModel" }],
      default: [],
    },
    academicLevelIds: {
      type: [
        { type: mongoose.Schema.Types.ObjectId, ref: "AcademicLevelModel" },
      ],
      default: [],
    },
    studyModeIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "StudyModeModel" }],
      default: [],
    },
    campusIds: {
      type: [
        { type: mongoose.Schema.Types.ObjectId, ref: "OrganizationUnitModel" },
      ],
      default: [],
    },
    // Optional periodic-only restriction for approved individual registration.
    targetEnrollmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentProgramEnrollmentModel",
    },
    windows: {
      type: [
        new mongoose.Schema({
          purpose: {
            type: String,
            enum: [
              "application",
              "initial_registration",
              "term_registration",
              "course_selection",
              "add_drop",
            ],
          },
          name: multilingualRequired,
          description: multilingualOptional,
          // Inclusive opening and exclusive closing instant; stored as UTC dates.
          opensAt: Date,
          closesAt: Date,
          formDefinitionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "FormDefinitionModel",
          },
          reviewAssignment: {
            type: new mongoose.Schema(
              {
                mode: {
                  type: String,
                  enum: ["balanced_groups", "direct", "assigned_advisor"],
                  default: "direct",
                },
                // Used only for direct/assigned_advisor routing.
                workflowDefinitionId: {
                  type: mongoose.Schema.Types.ObjectId,
                  ref: "WorkflowDefinitionModel",
                },
                // System-managed cursor, not client configuration or queue length.
                nextSequenceNumber: { type: Number, default: 0 },
                groups: {
                  type: [
                    new mongoose.Schema({
                      name: multilingualRequired,
                      description: multilingualOptional,
                      workflowDefinitionId: {
                        type: mongoose.Schema.Types.ObjectId,
                        ref: "WorkflowDefinitionModel",
                      },
                      // Operational pause affects new assignments, not existing ones.
                      acceptNewAssignments: {
                        type: String,
                        enum: ["yes", "no"],
                        default: "yes",
                      },
                      stepAssignments: {
                        type: [
                          new mongoose.Schema(
                            {
                              // Matches a step in this group's exact workflow definition.
                              step: Number,
                              // Approval units, not a fixed list of staff appointments.
                              approverOrgUnitIds: {
                                type: [
                                  {
                                    type: mongoose.Schema.Types.ObjectId,
                                    ref: "OrganizationUnitModel",
                                  },
                                ],
                                default: [],
                              },
                            },
                            { _id: false },
                          ),
                        ],
                        default: [],
                      },
                    }),
                  ],
                  default: [],
                },
              },
              { _id: false },
            ),
            default: () => ({}),
          },
        }),
      ],
      default: [],
    },
    // Publication authorization is separate from each student's review route.
    approvalWorkflowDefinitionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowDefinitionModel",
    },
    approvalWorkflowInstanceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowInstanceModel",
    },
    previousVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RegistrationCampaignModel",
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
    sourceSystem: { type: String, trim: true },
    externalId: { type: String, trim: true },
    importBatchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ImportBatchModel",
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "UserModel" },
  },
  { timestamps: true, optimisticConcurrency: true },
);

registrationCampaignSchema.index(
  { tenantId: 1, code: 1, version: 1 },
  { unique: true },
);
registrationCampaignSchema.index({
  tenantId: 1,
  code: 1,
  status: 1,
  version: -1,
});
registrationCampaignSchema.index({
  tenantId: 1,
  academicTermId: 1,
  purpose: 1,
  status: 1,
});
registrationCampaignSchema.index({
  tenantId: 1,
  organizationUnitId: 1,
  status: 1,
});
// Separate scope-array indexes avoid illegal parallel-array compound indexes.
registrationCampaignSchema.index({ tenantId: 1, cohortIds: 1, status: 1 });
registrationCampaignSchema.index({ tenantId: 1, programIds: 1, status: 1 });
registrationCampaignSchema.index({
  tenantId: 1,
  academicLevelIds: 1,
  status: 1,
});
registrationCampaignSchema.index({ tenantId: 1, studyModeIds: 1, status: 1 });
registrationCampaignSchema.index({ tenantId: 1, campusIds: 1, status: 1 });
registrationCampaignSchema.index({
  tenantId: 1,
  targetEnrollmentId: 1,
  status: 1,
});
registrationCampaignSchema.index(
  { tenantId: 1, approvalWorkflowInstanceId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      approvalWorkflowInstanceId: { $type: "objectId" },
    },
  },
);
registrationCampaignSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const RegistrationCampaignModel = mongoose.model(
  "RegistrationCampaignModel",
  registrationCampaignSchema,
);
module.exports = RegistrationCampaignModel;
