const mongoose = require("mongoose");
const { multilingual } = require("../../utils/Language/multilingual");

const notificationSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    recipientMembershipId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TenantMembershipModel",
    },
    title: multilingual,
    body: multilingual,
    // Controller values: in_app, email, sms.
    channel: {
      type: String,
      default: "in_app",
    },
    idempotencyKey: {
      type: String,
      trim: true,
    },
    // Controller values: queued, sent, failed, cancelled.
    status: {
      type: String,
      enum: ["queued", "sent", "failed", "cancelled"],
      default: "queued",
    },
    attempts: {
      type: Number,
      default: 0,
    },
    scheduledAt: {
      type: Date,
      default: Date.now,
    },
    sentAt: Date,
    readAt: Date,
    errorCode: {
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

notificationSchema.index(
  {
    tenantId: 1,
    idempotencyKey: 1,
  },
  {
    unique: true,
  },
);

notificationSchema.index({
  tenantId: 1,
  recipientMembershipId: 1,
  readAt: 1,
  createdAt: -1,
});

const NotificationModel = mongoose.model(
  "NotificationModel",
  notificationSchema,
);
module.exports = NotificationModel;
