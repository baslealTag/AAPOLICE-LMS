const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");
const { wholeNumber } = require("../../utils/wholeNumber");

const sequence = {
  type: Number,
  min: 1,
  required: true,
  validate: wholeNumber,
};

// Versioned body layout of a transcript: columns, grouping and GPA display.
// Header, footer and watermark images stay in LetterHeaderFooterVersionModel.
// A published version is never edited; reprints draw from it again.
const transcriptFormatVersionSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    // Stable family code; each revision has its own document ID and version.
    code: { type: String, trim: true, lowercase: true, required: true },
    version: { type: Number, default: 1 },
    name: multilingualRequired,
    description: multilingualOptional,
    organizationUnitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
    },
    // semester_transcript, cumulative_transcript. Empty means any transcript.
    documentTypes: {
      type: [{ type: String, trim: true, lowercase: true }],
      default: [],
    },
    // Empty scope arrays mean unrestricted in the authorized tenant context.
    programIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "ProgramModel" }],
      default: [],
    },
    academicLevelIds: {
      type: [
        { type: mongoose.Schema.Types.ObjectId, ref: "AcademicLevelModel" },
      ],
      default: [],
    },
    cohortIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "CohortModel" }],
      default: [],
    }, // Optional explicit intake cohorts; otherwise use the admission-date range.
    appliesToAdmissionFrom: Date,
    appliesToAdmissionUntil: Date, // Inclusive, as on the letterhead.
    language: {
      type: String,
      enum: ["en", "am", "bilingual"],
      default: "en",
    },
    page: {
      type: new mongoose.Schema(
        {
          size: { type: String, enum: ["a4", "a3", "letter"], default: "a4" },
          orientation: {
            type: String,
            enum: ["portrait", "landscape"],
            default: "portrait",
          },
          // 2 = terms printed side by side.
          bodyColumns: {
            type: Number,
            min: 1,
            max: 2,
            default: 1,
            validate: wholeNumber,
          },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    // Course table columns, printed in sequence order.
    columns: {
      type: [
        new mongoose.Schema(
          {
            field: {
              type: String,
              enum: [
                "course_code",
                "course_name",
                "credits",
                "score",
                "grade",
                "grade_point",
                "quality_points", // credits x grade point
                "remark", // Written by the renderer, such as a repeated attempt left out of the GPA.
              ],
              required: true,
            },
            label: multilingualRequired,
            sequence,
            widthPercent: { type: Number, min: 1, max: 100 },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    display: {
      type: new mongoose.Schema(
        {
          groupBy: {
            type: String,
            enum: ["term", "study_year", "none"],
            default: "term",
          },
          termGpa: { type: String, enum: ["yes", "no"], default: "yes" },
          cumulativeGpa: { type: String, enum: ["yes", "no"], default: "yes" },
          majorGpa: { type: String, enum: ["yes", "no"], default: "no" },
          academicStanding: {
            type: String,
            enum: ["yes", "no"],
            default: "no",
          },
          gradingLegend: { type: String, enum: ["yes", "no"], default: "yes" },
          studentPhoto: { type: String, enum: ["yes", "no"], default: "no" },
          recognizedCredits: {
            type: String,
            enum: ["yes", "no"],
            default: "yes",
          },
          // Which attempts of a repeated course are printed. GPA always
          // follows the academic policy, not this setting.
          repeatedCourses: {
            type: String,
            enum: ["all_attempts", "counted_attempts"],
            default: "all_attempts",
          },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    // Signature places to print; the actual signers are chosen at issuance.
    signatureBlocks: {
      type: [
        new mongoose.Schema(
          {
            officialTitle: multilingualRequired, // Registrar, Dean.
            sequence,
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    footnote: multilingualOptional,
    // Approved renderer code that knows how to draw this layout.
    renderer: {
      type: new mongoose.Schema(
        {
          code: { type: String, trim: true, lowercase: true },
          version: { type: String, trim: true },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    // Version 1 has none; every later version names the one before it.
    previousVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TranscriptFormatVersionModel",
      required: function () {
        return this.version > 1;
      },
      validate: {
        validator: function (value) {
          return value == null || !(this.version <= 1);
        },
        message: "Version 1 cannot have a previous version",
      },
    },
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

transcriptFormatVersionSchema.index(
  { tenantId: 1, code: 1, version: 1 },
  { unique: true },
);
transcriptFormatVersionSchema.index({
  tenantId: 1,
  status: 1,
  organizationUnitId: 1,
  documentTypes: 1,
});
// Keep scope indexes separate: a compound index cannot index parallel arrays.
transcriptFormatVersionSchema.index({ tenantId: 1, programIds: 1, status: 1 });
transcriptFormatVersionSchema.index({
  tenantId: 1,
  academicLevelIds: 1,
  status: 1,
});
transcriptFormatVersionSchema.index({ tenantId: 1, cohortIds: 1, status: 1 });

const TranscriptFormatVersionModel = mongoose.model(
  "TranscriptFormatVersionModel",
  transcriptFormatVersionSchema,
);
module.exports = TranscriptFormatVersionModel;
