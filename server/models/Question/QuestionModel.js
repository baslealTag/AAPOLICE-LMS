const mongoose = require("mongoose");
const { QUESTION_TYPES } = require("../../utils/questionTypes");

// One revision of a question. familyId groups revisions. A published revision
// is never edited: a change creates version + 1.
const questionSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    bankId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "QuestionBankModel",
    },
    familyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "QuestionModel",
    }, // First revision's _id.
    version: { type: Number, default: 1 },
    previousVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "QuestionModel",
    },
    // single_choice, multiple_choice, true_false, fill_blank, short_answer,
    // essay, workout or description (instructions only). The rules of each kind
    // are in utils/questionTypes.js.
    type: { type: String, enum: Object.keys(QUESTION_TYPES), required: true },
    // The one language this question is written in. Every text below (stem,
    // option and blank labels, rubric, explanation) is in this language.
    // en English, am Amharic, or Afaan Oromo, ti Tigrinya, so Somali, af Afar.
    questionLang: {
      type: String,
      enum: ["en", "am", "or", "ti", "so", "af"],
      required: true,
    },
    // The question text the student reads, without the answer choices.
    stem: { type: String, trim: true, required: true },
    // Optional pictures or files shown with the question, such as a diagram.
    // Stores upload paths only, not the files. Empty when there are none.
    stemFilePaths: { type: [{ type: String, trim: true }], default: [] },
    // Option and blank _ids are stable inside a revision; responses store them.
    options: {
      type: [
        new mongoose.Schema({
          label: { type: String, trim: true, required: true },
          filePath: { type: String, trim: true }, // Option image upload path.
        }),
      ],
      default: [],
    },
    blanks: {
      type: [
        new mongoose.Schema({
          label: { type: String, trim: true },
        }),
      ],
      default: [],
    },
    configuration: {
      type: new mongoose.Schema(
        {
          minSelections: Number,
          maxSelections: Number,
          shuffleOptions: { type: String, enum: ["yes", "no"], default: "no" },
          maxWords: Number,
          allowedMimeTypes: {
            type: [{ type: String, trim: true }],
            default: [],
          },
          maxFiles: Number,
          maxFileSizeBytes: Number,
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    // Private: never part of a student payload unless released by the assessment.
    answerKey: {
      type: new mongoose.Schema(
        {
          correctOptionIds: {
            type: [mongoose.Schema.Types.ObjectId],
            default: [],
          },
          correctBoolean: Boolean,
          blankAnswers: {
            type: [
              new mongoose.Schema(
                {
                  blankId: mongoose.Schema.Types.ObjectId, // Embedded blanks._id; no ref.
                  acceptedValues: {
                    type: [{ type: String, trim: true }],
                    default: [],
                  },
                  caseSensitive: {
                    type: String,
                    enum: ["yes", "no"],
                    default: "no",
                  },
                  numericTolerance: Number,
                },
                { _id: false },
              ),
            ],
            default: [],
          },
        },
        { _id: false },
      ),
      select: false,
    },
    rubric: {
      type: [
        new mongoose.Schema({
          criterion: { type: String, trim: true, required: true },
          maxMarks: Number,
          levels: {
            type: [
              new mongoose.Schema(
                {
                  label: { type: String, trim: true },
                  marks: Number,
                  description: { type: String, trim: true },
                },
                { _id: false },
              ),
            ],
            default: [],
          },
        }),
      ],
      select: false,
    },
    // Worked solution.
    explanation: { type: String, trim: true, select: false },
    defaultMarks: Number,
    scoring: {
      type: new mongoose.Schema(
        {
          partialCredit: {
            type: String,
            enum: ["none", "proportional"],
            default: "none",
          },
          negativeMarksPerWrong: { type: Number, default: 0 },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    gradingMode: { type: String, enum: ["automatic", "manual"] },
    difficulty: { type: String, enum: ["easy", "medium", "hard"] },
    tags: {
      type: [{ type: String, trim: true, lowercase: true }],
      default: [],
    },
    courseIds: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "CourseModel",
        },
      ],
      default: [],
    },
    // A learning outcome lives inside one CourseVersion, so the version is stored
    // with the embedded outcome _id to keep the pair resolvable.
    learningOutcomes: {
      type: [
        new mongoose.Schema(
          {
            courseVersionId: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "CourseVersionModel",
            },
            learningOutcomeId: mongoose.Schema.Types.ObjectId, // Embedded CourseVersion learningOutcomes._id; no ref.
          },
          { _id: false },
        ),
      ],
      default: [],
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

questionSchema.index(
  { tenantId: 1, familyId: 1, version: 1 },
  {
    unique: true,
    partialFilterExpression: { familyId: { $type: "objectId" } },
  },
);
questionSchema.index({ tenantId: 1, bankId: 1, status: 1, type: 1 });
questionSchema.index({ tenantId: 1, bankId: 1, tags: 1 });
questionSchema.index({ tenantId: 1, courseIds: 1, status: 1 });

const QuestionModel = mongoose.model("QuestionModel", questionSchema);
module.exports = QuestionModel;
