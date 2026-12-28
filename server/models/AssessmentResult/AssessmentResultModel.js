const mongoose = require("mongoose");
const { multilingualOptional } = require("../../utils/Language/multilingual");

const resultStatuses = ["provisional", "final", "voided"];

const twoDecimals = (value) =>
  typeof value === "number"
    ? Math.round((value + Number.EPSILON) * 100) / 100
    : value;

// Total for one attempt. While pendingManualItems > 0 the result cannot be
// final, and pending items are never treated as zero.
const assessmentResultSchema = new mongoose.Schema(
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
    assignmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentAssessmentAssignmentModel",
    },
    assessmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AssessmentModel",
    },
    assessmentVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AssessmentVersionModel",
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentModel",
    },
    studentCourseRegistrationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentCourseRegistrationModel",
    },
    // Copied from the assessment. No default: a wrong guess would put a practice
    // quiz in the course grade, or leave an exam out of it.
    contribution: {
      type: String,
      enum: ["marked", "non_marked"],
      required: true,
    },
    rawMarks: { type: Number, default: 0 }, // Sum of current grading records.
    latePenaltyMarks: { type: Number, default: 0 },
    awardedMarks: { type: Number, default: 0 },
    maximumMarks: { type: Number, required: true }, // Sum of the attempt items' marks.
    // For display, rounded to 2 decimals. Calculate grades from the marks.
    percentage: { type: Number, set: twoDecimals },
    pendingManualItems: { type: Number, default: 0 },
    status: { type: String, enum: resultStatuses, default: "provisional" },
    // Whether this attempt is the one counted by the selection rule.
    counted: { type: String, enum: ["yes", "no"], default: "no" },
    finalizedAt: Date,
    finalizedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    overallFeedback: multilingualOptional,
    // Release is separate from finalization.
    release: {
      type: new mongoose.Schema(
        {
          marksReleasedAt: Date,
          feedbackReleasedAt: Date,
          correctAnswersReleasedAt: Date,
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    history: {
      type: [
        new mongoose.Schema(
          {
            // Show whether the marks or the penalty changed. maximumMarks is
            // not here: the attempt's items never change.
            rawMarks: Number,
            latePenaltyMarks: Number,
            awardedMarks: Number,
            resultStatus: { type: String, enum: resultStatuses },
            changedAt: Date,
            reason: { type: String, trim: true },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

assessmentResultSchema.index({ tenantId: 1, attemptId: 1 }, { unique: true });
assessmentResultSchema.index({ tenantId: 1, assessmentId: 1, status: 1 });
assessmentResultSchema.index({
  tenantId: 1,
  studentCourseRegistrationId: 1,
  contribution: 1,
  counted: 1,
});

const AssessmentResultModel = mongoose.model(
  "AssessmentResultModel",
  assessmentResultSchema,
);
module.exports = AssessmentResultModel;
