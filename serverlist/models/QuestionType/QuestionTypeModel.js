const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");

// Catalog of supported question formats. Built-in types have no tenantId; a
// tenant's own custom type may only use manual grading until an approved
// adapter exists. No executable grading code is stored here.
const questionTypeSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    // single_choice, multiple_choice, true_false, fill_blank, short_answer,
    // essay, workout, description (instructions only), custom
    code: { type: String, trim: true, lowercase: true },
    name: multilingualRequired,
    description: multilingualOptional,
    responseShape: {
      type: String,
      enum: [
        "option_ids",
        "boolean",
        "blanks",
        "text",
        "text_and_files",
        "files",
        "none",
      ],
    },
    gradingModes: {
      type: [{ type: String, enum: ["automatic", "manual"] }],
      default: [],
    },
    supportsPartialCredit: { type: String, enum: ["yes", "no"], default: "no" },
    rendererAdapter: { type: String, trim: true }, // Approved application adapter name.
    graderAdapter: { type: String, trim: true },
    configVersion: { type: Number, default: 1 }, // Configuration contract version.
    status: {
      type: String,
      enum: ["active", "deprecated"],
      default: "active",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

questionTypeSchema.index({ tenantId: 1, code: 1 }, { unique: true });
questionTypeSchema.index({ tenantId: 1, status: 1 });

const QuestionTypeModel = mongoose.model(
  "QuestionTypeModel",
  questionTypeSchema,
);
module.exports = QuestionTypeModel;
