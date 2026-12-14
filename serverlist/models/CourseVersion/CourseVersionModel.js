const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");

const courseVersionSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: "CourseModel" },
    version: { type: Number, default: 1 },
    name: multilingualRequired,
    description: multilingualOptional,
    academicLevelIds: {
      type: [
        { type: mongoose.Schema.Types.ObjectId, ref: "AcademicLevelModel" },
      ],
      default: [],
    },
    contactHours: {
      type: [
        new mongoose.Schema({
          name: multilingualOptional,
          totalHours: Number,
        }),
      ],
      default: [],
    },

    learningOutcomes: {
      type: [
        new mongoose.Schema({
          description: multilingualRequired,
        }),
      ],
      default: [],
    },
    syllabusPath: { type: String, trim: true }, // Syllabus document upload.
    validFrom: Date,
    validUntil: Date,
    previousVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CourseVersionModel",
    },
    status: { type: String, enum: ["active", "retired"], default: "active" },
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

courseVersionSchema.index(
  { tenantId: 1, courseId: 1, version: 1 },
  { unique: true },
);
courseVersionSchema.index({
  tenantId: 1,
  courseId: 1,
  status: 1,
  validFrom: -1,
});
courseVersionSchema.index({ tenantId: 1, status: 1, "name.en": 1 });
courseVersionSchema.index({ tenantId: 1, status: 1, "name.am": 1 });
courseVersionSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const CourseVersionModel = mongoose.model(
  "CourseVersionModel",
  courseVersionSchema,
);
module.exports = CourseVersionModel;
