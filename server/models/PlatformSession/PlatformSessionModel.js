const mongoose = require("mongoose");

const platformSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    sid: {
      type: String,
      trim: true,
    },
    deviceLabel: { type: String, trim: true },
    deviceType: { type: String, trim: true },
    browserName: { type: String, trim: true },
    operatingSystem: { type: String, trim: true },
    userAgentHash: { type: String, trim: true },
    ipHash: { type: String, trim: true },
    tokenFamilyId: { type: String, trim: true },
    securityVersion: {
      type: Number,
      default: 0,
    },
    refreshTokenHash: {
      type: String,
      trim: true,
      select: false,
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
    mfaVerifiedAt: Date,
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

platformSessionSchema.index(
  {
    sid: 1,
  },
  {
    unique: true,
  },
);

platformSessionSchema.index(
  {
    expiresAt: 1,
  },
  {
    expireAfterSeconds: 0,
  },
);
platformSessionSchema.index({
  userId: 1,
  revokedAt: 1,
  expiresAt: 1,
  lastSeenAt: -1,
});
platformSessionSchema.index({ userId: 1, tokenFamilyId: 1 });

const PlatformSessionModel = mongoose.model(
  "PlatformSessionModel",
  platformSessionSchema,
);
module.exports = PlatformSessionModel;
