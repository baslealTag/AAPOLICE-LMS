const mongoose = require("mongoose");
const { multilingualRequired } = require("../../utils/Language/multilingual");

// The stable activity. One engine for assignments, tests, exams, quizzes and
// practice. Purpose and contribution are separate: a quiz can be marked or
// practice. Non-marked results never reach the course result.
const assessmentSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    eLearningCourseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ELearningCourseModel",
    },
    courseOfferingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CourseOfferingModel",
    },
    code: { type: String, trim: true, lowercase: true },
    title: multilingualRequired,
    purpose: {
      type: String,
      enum: ["assignment", "test", "examination", "quiz", "practice", "other"],
    },
    contribution: { type: String, enum: ["marked", "non_marked"] },
    // Required by controllers when marked: where the result counts.
    assessmentSchemeVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AssessmentSchemeVersionModel",
    },
    schemeComponentId: mongoose.Schema.Types.ObjectId, // Embedded components._id; no ref.
    // Plan version the unit was taken from; unit _ids survive cloning, so this
    // pins history and lets the unit be resolved and validated.
    courseTeachingPlanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CourseTeachingPlanModel",
    },
    teachingPlanUnitId: mongoose.Schema.Types.ObjectId, // Embedded units._id in courseTeachingPlanId; no ref.
    currentVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AssessmentVersionModel",
    },
    status: {
      type: String,
      enum: ["draft", "active", "archived", "cancelled"],
      default: "draft",
    },
    // Author; proves manageAssessments permission.
    teachingAssignmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TeachingAssignmentModel",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

assessmentSchema.index(
  { tenantId: 1, courseOfferingId: 1, code: 1 },
  { unique: true },
);
assessmentSchema.index({
  tenantId: 1,
  courseOfferingId: 1,
  status: 1,
  purpose: 1,
});
assessmentSchema.index({ tenantId: 1, schemeComponentId: 1 });

const AssessmentModel = mongoose.model("AssessmentModel", assessmentSchema);
module.exports = AssessmentModel;
