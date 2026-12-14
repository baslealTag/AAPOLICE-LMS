const mongoose = require("mongoose");

const staffAccessSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    membershipId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TenantMembershipModel",
    },
    organizationUnitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
      default: null,
    },
    includeDescendants: {
      type: Boolean,
      default: false,
    },
    group: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "GroupModel",
        },
      ],
      default: [],
    },
    addPrms: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "PermissionModel",
        },
      ],
      default: [],
    },
    restrictedPrms: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "PermissionModel",
        },
      ],
      default: [],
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
    grantedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

staffAccessSchema.index(
  {
    tenantId: 1,
    membershipId: 1,
    organizationUnitId: 1,
  },
  {
    unique: true,
  },
);

const StaffAccessModel = mongoose.model("StaffAccessModel", staffAccessSchema);
module.exports = StaffAccessModel;
