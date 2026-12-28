const mongoose = require("mongoose");

// The student's answer to one item slot. Only the shape matching the question
// type may be filled (service check). Editable only while the attempt is in
// progress and before its deadline; submitting the attempt locks it.
const studentAssessmentResponseSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    attemptId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AssessmentAttemptModel",
      required: true,
    },
    // AssessmentVersion sections.items._id; no ref.
    slotId: { type: mongoose.Schema.Types.ObjectId, required: true },
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "QuestionModel",
    }, // Empty for task items.
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentModel",
    },
    // How this answer was given: system on screen, paper on an answer sheet. For
    // paper the fields below are empty. That does not mean "left blank", and
    // automatic marking must skip it. No default: the service sets it from the
    // attempt's deliveryMode, or from the version item when that is hybrid. A
    // forgotten "paper" would otherwise be saved as "system" and marked 0.
    answerMethod: {
      type: String,
      enum: ["system", "paper"],
      required: true,
    },
    selectedOptionIds: { type: [mongoose.Schema.Types.ObjectId], default: [] },
    booleanValue: Boolean,
    numericValue: Number, // numerical: without the unit.
    textValue: { type: String, trim: true },
    blankValues: {
      type: [
        new mongoose.Schema(
          {
            blankId: mongoose.Schema.Types.ObjectId, // Question blanks._id; no ref.
            value: { type: String, trim: true },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    // matching: the right item picked for each left item. Left items without an
    // answer are absent.
    matchValues: {
      type: [
        new mongoose.Schema(
          {
            leftId: mongoose.Schema.Types.ObjectId, // Question matchingLeft._id; no ref.
            rightId: mongoose.Schema.Types.ObjectId, // Question matchingRight._id; no ref.
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    // ordering: all lines._id from first to last; no ref. Empty until the student
    // moves a line, which means not answered.
    orderedLineIds: { type: [mongoose.Schema.Types.ObjectId], default: [] },
    filePaths: { type: [{ type: String, trim: true }], default: [] }, // Private upload paths.
    wordCount: Number,
    // Incremented by every save; a stale save with a lower number is rejected.
    saveSequence: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["draft", "submitted"],
      default: "draft",
    },
    savedAt: Date,
    submittedAt: Date,
  },
  { timestamps: true, optimisticConcurrency: true },
);

// questionId is needed because a pool slot can draw several questions.
studentAssessmentResponseSchema.index(
  { tenantId: 1, attemptId: 1, slotId: 1, questionId: 1 },
  { unique: true },
);
studentAssessmentResponseSchema.index({ tenantId: 1, questionId: 1 }); // Item analysis.

const StudentAssessmentResponseModel = mongoose.model(
  "StudentAssessmentResponseModel",
  studentAssessmentResponseSchema,
);
module.exports = StudentAssessmentResponseModel;
