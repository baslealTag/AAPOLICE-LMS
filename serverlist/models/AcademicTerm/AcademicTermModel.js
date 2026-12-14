const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");

const academicTermSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    academicYearId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicYearModel",
      required: true,
    },
    code: { type: String, trim: true, lowercase: true, required: true }, // AY2023-2024-T1, AY2023-2024-T2, etc.
    name: multilingualRequired, // Academic Year 2023-2024 Term 1, Academic Year 2023-2024 Term 2, etc.
    description: multilingualOptional,
    isRegular: { type: String, enum: ["yes", "no"], default: "yes" },
    regularTermNumber: Number, // 1, 2, 3, etc. for regular terms. Null for non-regular terms. // depending on the regularTermCount on AcadamicYearModel
    startDate: Date,
    // Exclusive end of the academic term. Depending on academic start date
    endDate: Date, // Depending on acadamic end date
    events: {
      type: [
        new mongoose.Schema({
          name: multilingualRequired,
          description: multilingualOptional,
          hasDateRange: { type: String, enum: ["yes", "no"], default: "no" },
          // Single calendar date when hasDateRange is no.
          date: Date,
          // Inclusive first/last calendar dates when hasDateRange is yes.
          startDate: Date,
          endDate: Date,
        }),
      ],
      default: [],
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

academicTermSchema.index(
  { tenantId: 1, academicYearId: 1, code: 1 },
  { unique: true },
);
academicTermSchema.index(
  { tenantId: 1, academicYearId: 1, regularTermNumber: 1 },
  {
    unique: true,
    partialFilterExpression: {
      isRegular: "yes",
      regularTermNumber: { $type: "number" },
    },
  },
);
academicTermSchema.index({
  tenantId: 1,
  academicYearId: 1,
  startDate: 1,
  code: 1,
});
academicTermSchema.index({ tenantId: 1, startDate: -1 });
academicTermSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const AcademicTermModel = mongoose.model(
  "AcademicTermModel",
  academicTermSchema,
);
module.exports = AcademicTermModel;
