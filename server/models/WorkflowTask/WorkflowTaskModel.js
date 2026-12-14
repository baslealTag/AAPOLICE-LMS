const mongoose = require("mongoose");
const { multilingualOptional } = require("../../utils/Language/multilingual");

const workflowTaskSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    instanceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowInstanceModel",
    },
    step: Number,
    // The definition's orgunitId is the approval unit for this step.
    orgunitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
    },
    assignedMembershipId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TenantMembershipModel",
    },
    // Embedded group ID copied from the instance for the indexed team inbox.
    reviewGroupId: mongoose.Schema.Types.ObjectId,
    assignedPositionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserPositionModel",
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    decidedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    decidedAt: Date,
    reason: multilingualOptional,
    // Private evidence upload; required on decisions according to the step policy.
    decisionDocumentPath: String,
    dueAt: Date,
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

workflowTaskSchema.index(
  { tenantId: 1, instanceId: 1, step: 1 },
  { unique: true },
);
workflowTaskSchema.index({
  tenantId: 1,
  assignedMembershipId: 1,
  status: 1,
  dueAt: 1,
});
workflowTaskSchema.index({
  tenantId: 1,
  orgunitId: 1,
  status: 1,
  dueAt: 1,
});
workflowTaskSchema.index({
  tenantId: 1,
  reviewGroupId: 1,
  orgunitId: 1,
  status: 1,
  assignedMembershipId: 1,
  dueAt: 1,
});

const WorkflowTaskModel = mongoose.model(
  "WorkflowTaskModel",
  workflowTaskSchema,
);
module.exports = WorkflowTaskModel;
