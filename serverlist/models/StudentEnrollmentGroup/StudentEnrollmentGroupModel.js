const mongoose = require("mongoose");

const studentEnrollmentGroupSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentModel",
      required: true,
    },
    groupTypeId: {
      // fast-track, dual-degree, concurrent study etc.
      type: mongoose.Schema.Types.ObjectId,
      ref: "EnrollmentGroupTypeModel",
      required: true,
    },
    studentNumberPolicy: {
      type: String,
      enum: ["shared", "independent"],
      default: "independent",
    },
    status: {
      type: String,
      enum: ["active", "completed", "cancelled"],
      default: "active",
    },
    startDate: Date,
    endDate: Date,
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
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

studentEnrollmentGroupSchema.index({ tenantId: 1, code: 1 }, { unique: true });
studentEnrollmentGroupSchema.index({
  tenantId: 1,
  studentId: 1,
  status: 1,
});
studentEnrollmentGroupSchema.index({
  tenantId: 1,
  groupTypeId: 1,
  status: 1,
});
studentEnrollmentGroupSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const StudentEnrollmentGroupModel = mongoose.model(
  "StudentEnrollmentGroupModel",
  studentEnrollmentGroupSchema,
);
module.exports = StudentEnrollmentGroupModel;
