const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true
    },
    personId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PersonModel",
      required: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      required: true
    },
    passwordHash: {
      type: String,
      select: false,
    },
    sourceSystem: {
      type: String,
      trim: true,
    },
    externalId: {
      type: String,
      trim: true,
    },
    importBatchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ImportBatchModel",
    },
    studentNumber: {
      type: String,
      trim: true,
      require: true
    },
    passwordHash: {
      type: String,
      trim: true,
      select: false,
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

studentSchema.index(
  {
    tenantId: 1,
    personId: 1,
  },
  {
    unique: true,
  },
);

studentSchema.index(
  { tenantId: 1, email: 1 },
  {
    unique: true,
  },
);

studentSchema.index(
  {
    tenantId: 1,
    sourceSystem: 1,
    externalId: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: {
        $type: "string",
      },
      externalId: {
        $type: "string",
      },
    },
  },
);

const StudentModel = mongoose.model("StudentModel", studentSchema);
module.exports = StudentModel;
