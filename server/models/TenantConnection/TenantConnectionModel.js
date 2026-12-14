const mongoose = require("mongoose");

const tenantConnectionSchema = new mongoose.Schema(
  {
    // Organization that initiated the connection request
    requesterTenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },

    // Organization receiving the request
    targetTenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },

    code: {
      type: String,
      trim: true,
      lowercase: true,
      required: true,
    },

    // What the organizations agree to share or do
    scopes: {
      type: [String],
      enum: [
        "courses:read",
        "course_offerings:read",
        "enrollments:share",
        "users:lookup",
      ],
      default: [],
    },

    status: {
      type: String,
      enum: ["pending", "active", "suspended", "revoked", "expired"],
      default: "pending",
    },

    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
      required: true,
    },

    approvedByTarget: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },

    approvedAt: Date,
    validFrom: Date,
    validUntil: Date,

    // Optional pointer to credentials stored in a secrets manager
    secretReference: {
      type: String,
      trim: true,
      select: false,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

tenantConnectionSchema.index(
  { requesterTenantId: 1, targetTenantId: 1, code: 1 },
  { unique: true },
);

const TenantConnectionModel = mongoose.model(
  "TenantConnectionModel",
  tenantConnectionSchema,
);

module.exports = TenantConnectionModel;
