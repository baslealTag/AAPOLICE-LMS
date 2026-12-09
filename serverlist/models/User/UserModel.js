const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    tenantId: {
      type: ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    personId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PersonModel",
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    // Optional until the institution assigns a staff number.
    staffNumber: {
      type: String,
      trim: true,
    },
    passwordHash: {
      type: String,
      trim: true,
      select: false,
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
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

// One staff account per person per organization.
userSchema.index(
  { tenantId: 1, personId: 1 },
  { unique: true, name: "staff_user_tenant_person_unique" },
);

// Used directly by staff sign-in.
userSchema.index(
  { tenantId: 1, email: 1 },
  { unique: true, name: "staff_user_tenant_email_unique" },
);

userSchema.index(
  { tenantId: 1, staffNumber: 1 },
  {
    unique: true,
    name: "staff_user_tenant_number_unique",
    partialFilterExpression: { staffNumber: { $type: "string" } },
  },
);

const UserModel = mongoose.model("UserModel", userSchema);
module.exports = UserModel;
