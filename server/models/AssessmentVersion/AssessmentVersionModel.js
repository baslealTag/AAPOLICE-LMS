const mongoose = require("mongoose");
const {
  multilingual,
  multilingualOptional,
} = require("../../utils/Language/multilingual");
const { QUESTION_TYPES } = require("../../utils/questionTypes");
const { wholeNumber } = require("../../utils/wholeNumber");

const releaseRule = {
  type: String,
  enum: ["after_submission", "after_grading", "at_date", "never"],
  default: "after_grading",
};

// Immutable once published; a correction creates a new version.
const assessmentVersionSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    assessmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AssessmentModel",
    },
    version: { type: Number, default: 1 },
    previousVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AssessmentVersionModel",
    },
    // paper: students write by hand and staff enter the marks.
    // hybrid: some items online, some on paper; see sections[].items[].answerMethod.
    deliveryMode: {
      type: String,
      enum: ["online", "paper", "hybrid"],
      default: "online",
    },
    instructions: multilingualOptional,
    // Optional files that go with the instructions of the whole assessment, such
    // as a formula sheet. Stores upload paths only, not the files. Files for one
    // question are in QuestionModel.stemFilePaths.
    instructionFilePaths: {
      type: [{ type: String, trim: true }],
      default: [],
    },
    // The parts of the exam, in the order of this list, such as "Part 1: True or
    // false". Each section holds its own items, and questions never leave their
    // section. An exam without parts has one section; its title may stay empty.
    sections: {
      type: [
        new mongoose.Schema({
          // Required by controllers when there is more than one section.
          title: multilingual,
          instructions: multilingualOptional,
          // The question types it accepts. Empty = any type.
          types: {
            type: [{ type: String, enum: Object.keys(QUESTION_TYPES) }],
            default: [],
          },
          // The automatic _id of each item is the slot id used by attempts and
          // responses. It is unique in the whole version, not only the section.
          items: {
            type: [
              new mongoose.Schema({
                sequence: Number, // Order inside its section.
                kind: { type: String, enum: ["question", "pool", "task"] },
                // hybrid only: where the student answers this item. Starts as the
                // question's answerMethod; the teacher may change it here.
                answerMethod: { type: String, enum: ["system", "paper"] },
                questionId: {
                  type: mongoose.Schema.Types.ObjectId,
                  ref: "QuestionModel",
                  // Pools and tasks have no question of their own.
                  required: function () {
                    return this.kind === "question";
                  },
                }, // Exact revision.
                // One row of the allocation, such as "5 easy questions, 2 marks each".
                // Each student gets drawCount random questions from it.
                pool: {
                  type: new mongoose.Schema(
                    {
                      bankId: {
                        type: mongoose.Schema.Types.ObjectId,
                        ref: "QuestionBankModel",
                      },
                      tags: {
                        type: [{ type: String, trim: true, lowercase: true }],
                        default: [],
                      },
                      // Same list as QuestionModel.difficulty: change both.
                      difficulty: {
                        type: String,
                        enum: [
                          "very_easy",
                          "easy",
                          "medium",
                          "hard",
                          "very_hard",
                        ],
                      },
                      // Empty = any type its section accepts.
                      types: {
                        type: [
                          { type: String, enum: Object.keys(QUESTION_TYPES) },
                        ],
                        default: [],
                      },
                      drawCount: {
                        type: Number,
                        min: 1,
                        validate: wholeNumber,
                      },
                      // bank: publishing finds the questions with the filters above.
                      // picked: the teacher chose questionIds by hand.
                      source: {
                        type: String,
                        enum: ["bank", "picked"],
                        default: "bank",
                      },
                      // Exact revisions to draw from, fixed when published.
                      questionIds: {
                        type: [
                          {
                            type: mongoose.Schema.Types.ObjectId,
                            ref: "QuestionModel",
                          },
                        ],
                        default: [],
                      },
                    },
                    { _id: false },
                  ),
                  default: undefined,
                }, // Random draw at attempt start.
                taskPrompt: multilingual, // Required by controllers for task items.
                taskResponseShape: {
                  type: String,
                  enum: ["text", "files", "text_and_files"],
                },
                marks: Number, // Per drawn question for a pool.
                // Empty for a pool: each drawn question uses its own.
                gradingMode: { type: String, enum: ["automatic", "manual"] },
                required: { type: String, enum: ["yes", "no"], default: "yes" },
              }),
            ],
            default: [],
          },
        }),
      ],
      default: [],
    },
    totalMarks: Number, // Set by the teacher; the items must add up to it.
    passingMarks: Number,
    shuffleItems: { type: String, enum: ["yes", "no"], default: "no" },
    shuffleOptions: { type: String, enum: ["yes", "no"], default: "no" },
    // Availability, due date and time limit are separate concepts.
    timing: {
      type: new mongoose.Schema(
        {
          availableFrom: Date,
          availableUntil: Date,
          dueAt: Date,
          timeLimitMinutes: Number,
          autoSubmitOnExpiry: {
            type: String,
            enum: ["yes", "no"],
            default: "yes",
          },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    lateSubmission: {
      type: new mongoose.Schema(
        {
          allowed: { type: String, enum: ["yes", "no"], default: "no" },
          acceptUntil: Date,
          penaltyPercentPerDay: { type: Number, default: 0 },
          maxPenaltyPercent: { type: Number, default: 100 },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    // How many times a student may take it, and which try counts. Example, a
    // weekly quiz: maximumAttempts 3, selection "best", cooldownMinutes 30.
    // Paper and hybrid assessments allow only 1. A makeup exam is given
    // through the student's StudentAssessmentAssignment, not by raising
    // maximumAttempts.
    attempts: {
      type: new mongoose.Schema(
        {
          // How many times one student may start it. 1 = a normal exam.
          maximumAttempts: { type: Number, default: 1 },
          // Which attempt gives the student's result when there are several:
          // best = highest score, latest = the last one even if lower,
          // first = only the first counts (the rest are practice),
          // average = the mean of all attempts.
          selection: {
            type: String,
            enum: ["best", "latest", "first", "average"],
            default: "best",
          },
          // Minutes to wait after submitting before the next attempt can
          // start, so a student cannot guess their way through. 0 = no wait.
          cooldownMinutes: { type: Number, default: 0 },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    submission: {
      type: new mongoose.Schema(
        {
          allowedMimeTypes: {
            type: [{ type: String, trim: true }],
            default: [],
          },
          maxFiles: Number,
          maxFileSizeBytes: Number,
          maxWords: Number,
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    visibility: {
      type: new mongoose.Schema(
        {
          marks: releaseRule,
          marksReleaseAt: Date,
          feedback: releaseRule,
          feedbackReleaseAt: Date,
          correctAnswers: { ...releaseRule, default: "never" },
          correctAnswersReleaseAt: Date,
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    audience: {
      type: new mongoose.Schema(
        {
          // Empty = every enrolled student of the offering.
          classGroupIds: {
            type: [
              {
                type: mongoose.Schema.Types.ObjectId,
                ref: "StudentClassGroupModel",
              },
            ],
            default: [],
          },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    accessCodeHash: { type: String, trim: true, select: false }, // Optional exam code.
    workflowDefinitionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowDefinitionModel",
    },
    workflowInstanceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowInstanceModel",
    },
    status: {
      type: String,
      enum: [
        "draft",
        "pending_approval",
        "published",
        "superseded",
        "withdrawn",
      ],
      default: "draft",
    },
    publishedAt: Date,
    publishedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

assessmentVersionSchema.index(
  { tenantId: 1, assessmentId: 1, version: 1 },
  { unique: true },
);
assessmentVersionSchema.index({ tenantId: 1, assessmentId: 1, status: 1 });
assessmentVersionSchema.index({
  tenantId: 1,
  "timing.availableFrom": 1,
  status: 1,
});

const AssessmentVersionModel = mongoose.model(
  "AssessmentVersionModel",
  assessmentVersionSchema,
);
module.exports = AssessmentVersionModel;
