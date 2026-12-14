const mongoose = require("mongoose");

const studentIdentifierSchema = new mongoose.Schema(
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
    studentNumber: {
      type: String,
      trim: true,
      required: true,
    },
    numberPolicy: {
      type: String,
      enum: [
        "institution_lifetime",
        "enrollment_group",
        "program_specific",
        "legacy",
      ],
      default: "program_specific",
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    validFrom: Date,
    validUntil: Date,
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

studentIdentifierSchema.index(
  { tenantId: 1, studentNumber: 1 },
  { unique: true },
);
studentIdentifierSchema.index({
  tenantId: 1,
  studentId: 1,
  status: 1,
  validFrom: -1,
});
studentIdentifierSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const StudentIdentifierModel = mongoose.model(
  "StudentIdentifierModel",
  studentIdentifierSchema,
);
module.exports = StudentIdentifierModel;
