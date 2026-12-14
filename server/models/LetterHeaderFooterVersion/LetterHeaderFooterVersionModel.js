const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");

const letterHeaderFooterVersionSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    code: { type: String, trim: true, lowercase: true },
    version: { type: Number, default: 1 },
    name: multilingualRequired,
    organizationUnitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
    },
    documentTypes: {
      type: [{ type: String, trim: true, lowercase: true }],
      default: [],
    }, // Empty means the letterhead can be used for any document type.
    cohortIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "CohortModel" }],
      default: [],
    }, // Optional explicit intake cohorts; otherwise use the admission-date range.
    appliesToAdmissionFrom: Date,
    appliesToAdmissionUntil: Date,
    headerImagePath: { type: String, trim: true }, // Header media upload path.
    footerImagePath: { type: String, trim: true }, // Footer media upload path.
    watermarkImagePath: { type: String, trim: true }, // Optional watermark media upload path.
    verificationNotice: multilingualOptional,
    status: {
      type: String,
      enum: ["draft", "published", "retired"],
      default: "draft",
    },
    publishedAt: Date,
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

letterHeaderFooterVersionSchema.index(
  { tenantId: 1, code: 1, version: 1 },
  { unique: true },
);
letterHeaderFooterVersionSchema.index({
  tenantId: 1,
  status: 1,
  organizationUnitId: 1,
  documentTypes: 1,
});
letterHeaderFooterVersionSchema.index({ tenantId: 1, cohortIds: 1, status: 1 });

const LetterHeaderFooterVersionModel = mongoose.model(
  "LetterHeaderFooterVersionModel",
  letterHeaderFooterVersionSchema,
);
module.exports = LetterHeaderFooterVersionModel;
