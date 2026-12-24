const mongoose = require("mongoose");
const { QUESTION_TYPES } = require("../../utils/questionTypes");
const { wholeNumber } = require("../../utils/wholeNumber");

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
    // Such as single_choice, numerical, essay or file_submission. The full list
    // and the rules of each kind are in utils/questionTypes.js.
    type: { type: String, enum: Object.keys(QUESTION_TYPES), required: true },
    // The one language this question is written in. Every text below (stem,
    // option, blank, line and matching labels, rubric, explanation) uses it.
    // en English, am Amharic, or Afaan Oromo, ti Tigrinya, so Somali, af Afar.
    questionLang: {
      type: String,
      enum: ["en", "am", "or", "ti", "so", "af"],
      required: true,
    },
    // Where the student answers: system on screen, paper on an answer sheet. The
    // teacher's default; a hybrid assessment copies it and may change it.
    // Who marks the answer is gradingMode.
    answerMethod: {
      type: String,
      enum: ["system", "paper"],
      default: "system",
    },
    // The question text the student reads, without the answer choices.
    stem: { type: String, trim: true, required: true },
    // Optional pictures or files shown with the question, such as a diagram.
    // Stores upload paths only, not the files. Empty when there are none.
    stemFilePaths: { type: [{ type: String, trim: true }], default: [] },
    // Option, blank, line and matching item _ids are stable inside a revision;
    // responses store them.
    options: {
      type: [
        new mongoose.Schema({
          label: { type: String, trim: true, required: true },
          filePath: { type: String, trim: true }, // Option image upload path.
          // ordering_choice only: lines._id from first to last; no ref. The
          // server writes the label, such as "2, 4, 1, 3", from it.
          sequence: { type: [mongoose.Schema.Types.ObjectId], default: [] },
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
    // ordering and ordering_choice: the lines or paragraphs to put in order.
    // A label can hold several lines of text.
    lines: {
      type: [
        new mongoose.Schema({
          label: { type: String, trim: true, required: true },
          filePath: { type: String, trim: true },
        }),
      ],
      default: [],
    },
    // matching: the left column. Each item gets one item of matchingRight.
    matchingLeft: {
      type: [
        new mongoose.Schema({
          label: { type: String, trim: true, required: true },
          filePath: { type: String, trim: true },
        }),
      ],
      default: [],
    },
    // matching: the right column. It can have extra items that fit nothing.
    matchingRight: {
      type: [
        new mongoose.Schema({
          label: { type: String, trim: true, required: true },
          filePath: { type: String, trim: true },
        }),
      ],
      default: [],
    },
    configuration: {
      type: new mongoose.Schema(
        {
          // Leave a maximum empty for "no limit"; 0 is refused.
          minSelections: { type: Number, min: 0, validate: wholeNumber },
          maxSelections: { type: Number, min: 1, validate: wholeNumber },
          // no: never mix these options, for example with "All of the above".
          // yes: they are mixed when the assessment turns mixing on.
          shuffleOptions: { type: String, enum: ["yes", "no"], default: "yes" },
          // matching: whether one right item may be used several times.
          allowOptionReuse: {
            type: String,
            enum: ["yes", "no"],
            default: "no",
          },
          // numerical: the unit shown beside the answer box, such as "kg". The
          // student types only the number, so the unit is never compared.
          unit: { type: String, trim: true },
          maxWords: { type: Number, min: 1, validate: wholeNumber },
          allowedMimeTypes: {
            type: [{ type: String, trim: true }],
            default: [],
          },
          maxFiles: { type: Number, min: 1, validate: wholeNumber },
          maxFileSizeBytes: { type: Number, min: 1, validate: wholeNumber },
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
                  blankId: {
                    type: mongoose.Schema.Types.ObjectId,
                    required: true,
                  }, // Embedded blanks._id; no ref.
                  acceptedValues: {
                    type: [{ type: String, trim: true }],
                    default: [],
                  },
                  caseSensitive: {
                    type: String,
                    enum: ["yes", "no"],
                    default: "no",
                  },
                  numericTolerance: { type: Number, min: 0 },
                },
                { _id: false },
              ),
            ],
            default: [],
          },
          // numerical: right when the answer is within value ± tolerance.
          numericalAnswer: {
            type: new mongoose.Schema(
              {
                value: Number,
                tolerance: { type: Number, min: 0, default: 0 },
              },
              { _id: false },
            ),
            default: undefined,
          },
          // matching: the right item for each left item.
          correctPairs: {
            type: [
              new mongoose.Schema(
                {
                  // Embedded matchingLeft._id; no ref.
                  leftId: {
                    type: mongoose.Schema.Types.ObjectId,
                    required: true,
                  },
                  // Embedded matchingRight._id; no ref.
                  rightId: {
                    type: mongoose.Schema.Types.ObjectId,
                    required: true,
                  },
                },
                { _id: false },
              ),
            ],
            default: [],
          },
          // ordering: every order that is right, each a full list of lines._id.
          acceptedOrders: {
            type: [
              new mongoose.Schema(
                {
                  lineIds: {
                    type: [mongoose.Schema.Types.ObjectId],
                    default: [],
                  },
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
    // For the examiner only, to mark written answers and files. Never sent to a
    // student, even when the assessment releases the correct answers.
    referenceAnswer: {
      type: new mongoose.Schema(
        {
          text: { type: String, trim: true },
          keyPoints: { type: [{ type: String, trim: true }], default: [] },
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
    // Worked solution given by the teacher.
    explanation: { type: String, trim: true, select: false },
    defaultMarks: Number, // Suggestion. Not used when drawn from a pool.
    // How the system calculates marks for a question it marks itself. A question
    // never gets less than 0 marks.
    scoring: {
      type: new mongoose.Schema(
        {
          // A partly correct answer: none = 0 marks, proportional = part of the
          // marks. 2 of 3 pairs right, for 3 marks: 0 or 2.
          partialCredit: {
            type: String,
            enum: ["none", "proportional"],
            default: "none",
          },
          // Marks taken off for each wrong answer; an empty one loses nothing. It
          // only matters with proportional, because a wrong answer is already 0.
          negativeMarksPerWrong: { type: Number, default: 0 },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    // Filled in from the type. Only a type that allows both, such as fill_blank,
    // needs the teacher to choose.
    gradingMode: {
      type: String,
      enum: ["automatic", "manual"],
      default() {
        const modes = QUESTION_TYPES[this.type]?.gradingModes || [];
        return modes.length === 1 ? modes[0] : undefined;
      },
    },
    // Required by controllers before the question can be drawn from a pool.
    // AssessmentVersionModel pool.difficulty has the same list: change both.
    difficulty: {
      type: String,
      enum: ["very_easy", "easy", "medium", "hard", "very_hard"],
    },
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
