const mongoose = require("mongoose");

const iPSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    address: {
      type: String,
      trim: true,
    },
    // Controller values: deny, allow.
    action: {
      type: String,
      default: "deny",
    },
    reason: {
      type: String,
      trim: true,
    },
    // Controller values: active, revoked.
    status: {
      type: String,
      enum: ["active", "revoked"],
      default: "active",
    },
    validFrom: {
      type: Date,
      default: Date.now,
    },
    validUntil: Date,
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

iPSchema.index(
  {
    tenantId: 1,
    address: 1,
  },
  {
    unique: true,
  },
);

const IPModel = mongoose.model("IPModel", iPSchema);
module.exports = IPModel;
