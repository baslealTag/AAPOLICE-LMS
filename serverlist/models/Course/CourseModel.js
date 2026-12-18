const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");

const courseSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },

    code: { type: String, trim: true, lowercase: true }, // CSE101, MATH201, etc. It's commonly known as the course code or course number.
    description: multilingualOptional,
    organizationUnitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
    },
    currentVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CourseVersionModel",
    },
    status: {
      type: String,
      enum: ["active", "retired"],
      default: "active",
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
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

courseSchema.index({ tenantId: 1, code: 1 }, { unique: true });
courseSchema.index({ tenantId: 1, organizationUnitId: 1, status: 1, code: 1 });
courseSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const CourseModel = mongoose.model("CourseModel", courseSchema);
module.exports = CourseModel;
