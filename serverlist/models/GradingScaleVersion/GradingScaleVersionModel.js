const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");

const gradingScaleVersionSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    // Stable family code; each revision has its own document ID and version.
    code: { type: String, trim: true, lowercase: true },
    version: { type: Number, default: 1 },
    name: multilingualRequired,
    description: multilingualOptional,
    maximumScore: { type: Number, default: 100 },
    maximumGradePoint: { type: Number, default: 4 },
    scoreRounding: {
      type: new mongoose.Schema(
        {
          mode: {
            type: String,
            enum: ["none", "half_up", "floor", "ceiling"],
            default: "none",
          },
          decimalPlaces: { type: Number, default: 2 },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    bands: {
      type: [
        new mongoose.Schema({
          label: { type: String, trim: true },
          description: multilingualOptional,
          // Lower bound inclusive; upper exclusive except maximumScore itself.
          minimumScore: Number,
          maximumScore: Number,
          gradePoint: Number,
          isPassing: { type: String, enum: ["yes", "no"] },
          countsTowardGpa: { type: String, enum: ["yes", "no"] },
        }),
      ],
      default: [],
    },
    specialGrades: {
      type: [
        new mongoose.Schema({
          label: { type: String, trim: true },
          description: multilingualOptional,
          // Optional/null for non-GPA outcomes such as incomplete/withdrawal.
          gradePoint: Number,
          isPassing: { type: String, enum: ["yes", "no"] },
          countsTowardGpa: { type: String, enum: ["yes", "no"] },
        }),
      ],
      default: [],
    },
    validFrom: Date,
    // Exclusive upper bound for assigning this version to new records.
    validUntil: Date,
    previousVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "GradingScaleVersionModel",
    },
    status: {
      type: String,
      enum: ["draft", "active", "retired"],
      default: "draft",
    },
    publishedAt: Date,
    sourceSystem: { type: String, trim: true },
    externalId: { type: String, trim: true },
    importBatchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ImportBatchModel",
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "UserModel" },
  },
  { timestamps: true, optimisticConcurrency: true },
);

gradingScaleVersionSchema.index(
  { tenantId: 1, code: 1, version: 1 },
  { unique: true },
);
gradingScaleVersionSchema.index({
  tenantId: 1,
  code: 1,
  status: 1,
  validFrom: -1,
});
gradingScaleVersionSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const GradingScaleVersionModel = mongoose.model(
  "GradingScaleVersionModel",
  gradingScaleVersionSchema,
);
module.exports = GradingScaleVersionModel;
