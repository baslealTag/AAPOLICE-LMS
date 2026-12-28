const mongoose = require("mongoose");
const { multilingualOptional } = require("../../utils/Language/multilingual");

// One automatic or manual score for a response. A regrade adds a new
// revision and sets the previous one to current = "no"; nothing is overwritten.
// A response with a manual item and no current record is in the grading queue.
const assessmentGradingRecordSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    responseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentAssessmentResponseModel",
      required: true,
    },
    // attemptId and slotId are copied from the response (service check).
    attemptId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AssessmentAttemptModel",
      required: true,
    },
    slotId: { type: mongoose.Schema.Types.ObjectId, required: true },
    revision: { type: Number, default: 1 },
    current: { type: String, enum: ["yes", "no"], default: "yes" },
    method: { type: String, enum: ["automatic", "manual"], required: true },
    graderAdapter: {
      type: new mongoose.Schema(
        {
          code: { type: String, trim: true },
          version: { type: String, trim: true },
        },
        { _id: false },
      ),
      default: undefined,
    }, // Automatic only.
    gradedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    // Who typed the mark, when it was not gradedBy. Used for paper exams.
    enteredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    // Manual grading: the assignment with grade permission.
    teachingAssignmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TeachingAssignmentModel",
    },
    rubricScores: {
      type: [
        new mongoose.Schema(
          {
            criterionId: mongoose.Schema.Types.ObjectId, // Question rubric._id; no ref.
            levelLabel: { type: String, trim: true },
            marks: Number,
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    awardedMarks: Number, // Never above maximumMarks (service check).
    maximumMarks: Number,
    feedback: multilingualOptional,
    feedbackFilePaths: { type: [{ type: String, trim: true }], default: [] },
    reason: { type: String, trim: true }, // Required from revision 2: why it changed.
    gradedAt: Date,
  },
  { timestamps: true, optimisticConcurrency: true },
);

assessmentGradingRecordSchema.index(
  { tenantId: 1, responseId: 1, revision: 1 },
  { unique: true },
);
assessmentGradingRecordSchema.index(
  { tenantId: 1, responseId: 1 },
  { unique: true, partialFilterExpression: { current: "yes" } },
);
assessmentGradingRecordSchema.index({ tenantId: 1, attemptId: 1, current: 1 });
assessmentGradingRecordSchema.index({ tenantId: 1, gradedBy: 1, gradedAt: -1 });

const AssessmentGradingRecordModel = mongoose.model(
  "AssessmentGradingRecordModel",
  assessmentGradingRecordSchema,
);
module.exports = AssessmentGradingRecordModel;
