const mongoose = require("mongoose");

const workflowInstanceSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    definitionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowDefinitionModel",
    },
    subjectType: { type: String, trim: true },
    subjectId: { type: String, trim: true },
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    organizationUnitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
    },
    formSubmissionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FormSubmissionModel",
    },
    // Optional campaign routing context; other workflow subjects need none.
    reviewContext: {
      type: new mongoose.Schema(
        {
          campaignId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "RegistrationCampaignModel",
          },
          // Embedded window/group IDs, not separate collection references.
          campaignWindowId: mongoose.Schema.Types.ObjectId,
          reviewGroupId: mongoose.Schema.Types.ObjectId,
          assignmentSequence: Number,
          assignedAt: Date,
        },
        { _id: false },
      ),
    },
    idempotencyKey: { type: String, trim: true }, // system generated key to prevent duplicate workflow instances for the same subject
    currentStep: Number,
    status: {
      type: String,
      enum: ["pending", "in_progress", "approved", "rejected"],
      default: "pending",
    },
    revision: { type: Number, default: 0 },
    completedAt: Date,
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

workflowInstanceSchema.index(
  { tenantId: 1, idempotencyKey: 1 },
  {
    unique: true,
    partialFilterExpression: { idempotencyKey: { $type: "string" } },
  },
);
workflowInstanceSchema.index({ tenantId: 1, subjectType: 1, subjectId: 1 });
workflowInstanceSchema.index({ tenantId: 1, definitionId: 1, status: 1 });
workflowInstanceSchema.index({
  tenantId: 1,
  "reviewContext.campaignId": 1,
  "reviewContext.campaignWindowId": 1,
  "reviewContext.reviewGroupId": 1,
  status: 1,
});

const WorkflowInstanceModel = mongoose.model(
  "WorkflowInstanceModel",
  workflowInstanceSchema,
);
module.exports = WorkflowInstanceModel;
