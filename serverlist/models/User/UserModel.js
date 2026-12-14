const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    personId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PersonModel",
    },
    passwordHash: {
      type: String,
      trim: true,
      select: false,
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    isSuperAdmin: {
      type: String,
      enum: ["yes", "no"],
      default: "no",
    },
    hasChangedPwd: {
      type: String,
      enum: ["yes", "no"],
      default: "no",
    },
    failedLoginAttempts: {
      type: Number,
      default: 0,
    },
    lockoutUntil: Date,
    lastLoginAt: Date,
    passwordChangedAt: Date,
    securityVersion: {
      type: Number,
      default: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

userSchema.index(
  { personId: 1 },
  {
    unique: true,
    name: "user_person_unique",
  },
);

const UserModel = mongoose.model("UserModel", userSchema);
module.exports = UserModel;
