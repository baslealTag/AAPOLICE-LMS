const mongoose = require("mongoose");

const delegationSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    fromPosition: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserPositionModel",
      required: true,
    },
    organizationUnitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
      required: true,
    },
    delegator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
      required: true,
    },
    delegatee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
      required: true,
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
    startDate: {
      type: Date,
      required: true,
    },
    endDate: Date,
    status: {
      type: String,
      enum: ["pending", "rejected", "active", "revoked"],
      default: "pending",
    },
    revokedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    revokedAt: Date,
    revokeExplanation: String,
    revokingLtr: {
      type: String,
    }, // Revocation letter media upload path.
    activatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    activatedAt: Date,
    rejectedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    rejectedAt: Date,
    rejectionExplanation: String,
    delegationLtr: {
      type: String,
    }, // Delegation letter media upload path.
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
      required: true,
    },
  },
  { timestamps: true },
);

delegationSchema.index({
  tenantId: 1,
  delegatee: 1,
  status: 1,
  startDate: 1,
  endDate: 1,
});

delegationSchema.index({
  tenantId: 1,
  fromPosition: 1,
  status: 1,
  startDate: -1,
});

delegationSchema.index({
  tenantId: 1,
  organizationUnitId: 1,
  status: 1,
  startDate: -1,
});

const DelegationModel = mongoose.model("DelegationModel", delegationSchema);
module.exports = DelegationModel;
