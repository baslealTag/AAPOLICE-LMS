const mongoose = require("mongoose");
const { multilingualOptional } = require("../../utils/Language/multilingual");

// One attempt or assignment submission. The timer is server-side; resuming
// never restarts it.
const assessmentAttemptSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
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
    attemptNumber: { type: Number, default: 1 },
    // Copied from the version. A paper attempt is created by staff after the
    // exam, already submitted; the student never opens it. A hybrid attempt is
    // started by the student, and staff add the paper marks to it.
    deliveryMode: {
      type: String,
      enum: ["online", "paper", "hybrid"],
      default: "online",
    },
    // Answer sheet; paper and hybrid attempts only.
    paper: {
      type: new mongoose.Schema(
        {
          scriptNumber: { type: String, trim: true }, // Printed on the answer sheet.
          // Private upload paths.
          scanFilePaths: { type: [{ type: String, trim: true }], default: [] },
        },
        { _id: false },
      ),
      default: undefined,
    },
    // Pinned at start so a reload or resume shows exactly the same paper.
    items: {
      type: [
        new mongoose.Schema(
          {
            slotId: mongoose.Schema.Types.ObjectId, // AssessmentVersion sections.items._id; no ref.
            questionId: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "QuestionModel",
            }, // Exact revision drawn.
            sequence: Number,
            optionOrder: {
              type: [mongoose.Schema.Types.ObjectId],
              default: [],
            }, // Question options._id order.
            lineOrder: {
              type: [mongoose.Schema.Types.ObjectId],
              default: [],
            }, // ordering: starting order this student saw, by lines._id.
            marks: Number,
            // Copied from the version item, or from the question for a pool.
            gradingMode: { type: String, enum: ["automatic", "manual"] },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    // Copied from the version plus the student's overrides.
    effectiveRules: {
      type: new mongoose.Schema(
        {
          dueAt: Date,
          timeLimitMinutes: Number,
          extraMinutes: Number,
          lateAllowed: { type: String, enum: ["yes", "no"] },
          lateAcceptUntil: Date,
          penaltyPercentPerDay: Number,
          maxPenaltyPercent: Number,
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    startedAt: Date,
    // Earlier of start + time limit and the closing time; server-calculated.
    deadlineAt: Date,
    submittedAt: Date,
    minutesLate: { type: Number, default: 0 },
    status: {
      type: String,
      enum: [
        "in_progress",
        "submitted",
        "auto_submitted",
        "abandoned",
        "voided",
      ],
      default: "in_progress",
    },
    // Client idempotency key: a double click or retry does not submit twice.
    submissionKey: { type: String, trim: true },
    lastSavedAt: Date,
    clientAudit: {
      type: new mongoose.Schema(
        {
          startIp: { type: String, trim: true },
          startUserAgent: { type: String, trim: true },
          submitIp: { type: String, trim: true },
          submitUserAgent: { type: String, trim: true },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    voidedReason: multilingualOptional,
    voidedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

assessmentAttemptSchema.index(
  { tenantId: 1, assignmentId: 1, attemptNumber: 1 },
  { unique: true },
);
// One open attempt per assignment.
assessmentAttemptSchema.index(
  { tenantId: 1, assignmentId: 1 },
  { unique: true, partialFilterExpression: { status: "in_progress" } },
);
assessmentAttemptSchema.index(
  { tenantId: 1, submissionKey: 1 },
  {
    unique: true,
    partialFilterExpression: { submissionKey: { $type: "string" } },
  },
);
assessmentAttemptSchema.index({
  tenantId: 1,
  assessmentVersionId: 1,
  status: 1,
});
assessmentAttemptSchema.index({ tenantId: 1, status: 1, deadlineAt: 1 }); // Expiry job.

const AssessmentAttemptModel = mongoose.model(
  "AssessmentAttemptModel",
  assessmentAttemptSchema,
);
module.exports = AssessmentAttemptModel;
