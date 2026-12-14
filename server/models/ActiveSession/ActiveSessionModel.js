const mongoose = require("mongoose");

const activeSessionSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    membershipId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TenantMembershipModel",
    },
    sid: {
      type: String,
      trim: true,
    },
    // Controller values: student, staff.
    portal: {
      type: String,
      default: "student",
    },
    refreshTokenHash: {
      type: String,
      trim: true,
      select: false,
    },
    tokenFamilyId: {
      type: String,
      trim: true,
    },
    securityVersion: {
      type: Number,
      default: 0,
    },
    // Controller values: password, sso.
    authenticationMethod: {
      type: String,
      default: "password",
    },
    mfaVerifiedAt: Date,
    deviceLabel: {
      type: String,
      trim: true,
    },
    userAgentHash: {
      type: String,
      trim: true,
    },
    ipHash: {
      type: String,
      trim: true,
    },
    issuedAt: {
      type: Date,
      default: Date.now,
    },
    lastSeenAt: {
      type: Date,
      default: Date.now,
    },
    expiresAt: {
      type: Date,
    },
    revokedAt: Date,
    revokedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    revocationReason: {
      type: String,
      trim: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

activeSessionSchema.index(
  {
    sid: 1,
  },
  {
    unique: true,
  },
);

activeSessionSchema.index(
  {
    expiresAt: 1,
  },
  {
    expireAfterSeconds: 0,
  },
);

activeSessionSchema.index({
  tenantId: 1,
  userId: 1,
  revokedAt: 1,
});

const ActiveSessionModel = mongoose.model(
  "ActiveSessionModel",
  activeSessionSchema,
);
module.exports = ActiveSessionModel;
