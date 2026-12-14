const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");

const academicYearSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    calendarCode: {
      // regular_main or evening_main, extention , online
      type: String,
      trim: true,
      lowercase: true,
      required: true,
    }, // calander code does it need schema?
    code: {
      // AY2023-2024, AY2024-2025, etc.
      type: String,
      trim: true,
      lowercase: true,
      required: true,
    },
    name: multilingualRequired, // Academic Year 2023-2024, Academic Year 2024-2025, etc.
    description: multilingualOptional,
    organizationUnitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
    },
    studyModeIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "StudyModeModel" }],
      default: [],
    },
    academicLevelIds: {
      type: [
        { type: mongoose.Schema.Types.ObjectId, ref: "AcademicLevelModel" },
      ],
      default: [],
    },
    startDate: Date,
    // Exclusive end of the academic year.
    endDate: Date,
    regularTermCount: Number,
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

academicYearSchema.index(
  { tenantId: 1, calendarCode: 1, code: 1 },
  { unique: true },
);
academicYearSchema.index({ tenantId: 1, calendarCode: 1, startDate: -1 });
academicYearSchema.index({ tenantId: 1, organizationUnitId: 1, startDate: -1 });
academicYearSchema.index({ tenantId: 1, studyModeIds: 1, startDate: -1 });
academicYearSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const AcademicYearModel = mongoose.model(
  "AcademicYearModel",
  academicYearSchema,
);
module.exports = AcademicYearModel;
