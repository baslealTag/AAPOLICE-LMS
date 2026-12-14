const mongoose = require("mongoose");

const organizationIntegrationSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    code: {
      type: String,
      trim: true,
      lowercase: true,
    },
    provider: {
      type: String,
      trim: true,
    },
    endpoint: {
      type: String,
      trim: true,
    },
    secretReference: {
      type: String,
      trim: true,
      select: false,
    },
    apiKeyHash: {
      type: String,
      trim: true,
      select: false,
    },
    permissionIds: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "PermissionModel",
        },
      ],
      default: [],
    },
    // Controller values: disabled, active, revoked.
    status: {
      type: String,
      enum: ["disabled", "active", "revoked"],
      default: "disabled",
    },
    expiresAt: Date,
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

organizationIntegrationSchema.index(
  {
    tenantId: 1,
    code: 1,
  },
  {
    unique: true,
  },
);

const OrganizationIntegrationModel = mongoose.model(
  "OrganizationIntegrationModel",
  organizationIntegrationSchema,
);
module.exports = OrganizationIntegrationModel;
