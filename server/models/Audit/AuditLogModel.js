const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
  {
    // Tenant and platform events share one collection but remain separate scopes.
    scope: {
      type: String,
      enum: ["tenant", "platform"],
      default: "tenant",
    },
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    // A platform action may affect a tenant without becoming tenant-visible.
    targetTenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    actorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    // Controller values: user, system, integration.
    actorType: {
      type: String,
      default: "user",
    },
    actingForId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    delegationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DelegationModel",
    },
    // Controller values: student, staff, system.
    portal: {
      type: String,
      default: "system",
    },
    action: {
      type: String,
      trim: true,
    },
    module: {
      type: String,
      trim: true,
    },
    entityType: {
      type: String,
      trim: true,
    },
    entityId: {
      type: String,
      trim: true,
    },
    // Controller values: success, failure, denied.
    outcome: {
      type: String,
      default: "success",
    },
    requestId: {
      type: String,
      trim: true,
    },
    sessionId: {
      type: String,
      trim: true,
    },
    requestPath: {
      type: String,
      trim: true,
    },
    httpMethod: {
      type: String,
      trim: true,
    },
    ipAddress: {
      type: String,
      trim: true,
    },
    reason: {
      type: String,
      trim: true,
    },
    changedFields: {
      type: [String],
      default: [],
    },
    details: {
      type: String,
      required: true,
    },
    occurredAt: {
      type: Date,
      default: Date.now,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

auditLogSchema.index({
  scope: 1,
  tenantId: 1,
  occurredAt: -1,
});

auditLogSchema.index({
  scope: 1,
  tenantId: 1,
  entityType: 1,
  entityId: 1,
  occurredAt: -1,
});
auditLogSchema.index({ scope: 1, targetTenantId: 1, occurredAt: -1 });
auditLogSchema.index({ scope: 1, occurredAt: -1 });

const AuditLogModel = mongoose.model("AuditLogModel", auditLogSchema);
module.exports = AuditLogModel;
