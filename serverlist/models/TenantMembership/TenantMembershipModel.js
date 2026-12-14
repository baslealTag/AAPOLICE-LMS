const mongoose = require("mongoose");

const tenantMembershipSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentModel",
    },
    // Controller values: active, inactive
    status: {
      type: String,
      enum: ["active", "inactive"],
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

tenantMembershipSchema.index(
  {
    tenantId: 1,
    userId: 1,
  },
  {
    unique: true,
  },
);

const TenantMembershipModel = mongoose.model(
  "TenantMembershipModel",
  tenantMembershipSchema,
);
module.exports = TenantMembershipModel;
