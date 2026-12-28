const mongoose = require("mongoose");

// From "calculated" on, a result must say which rules and outcome it has.
const isGraded = function () {
  return this.status !== "draft";
};
// A special grade (I, W) is a decision and an imported grade was calculated
// elsewhere, so neither needs an assessment scheme.
const isCalculatedHere = function () {
  return (
    this.status !== "draft" &&
    !this.specialGradeId &&
    !this.sourceSystem &&
    !this.importBatchId
  );
};

// The student's versioned course grade. Only marked, counted, final assessment
// results contribute. An approved result is never edited: a correction creates
// a new version and the old one becomes superseded. Transcripts and GPA read
// only approved current results.
const courseResultSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    studentCourseRegistrationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentCourseRegistrationModel",
      required: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentModel",
      required: true,
    },
    courseOfferingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CourseOfferingModel",
      required: true,
    },
    courseVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CourseVersionModel",
      required: true,
    },
    academicTermId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicTermModel",
      required: true,
    },
    assessmentSchemeVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AssessmentSchemeVersionModel",
      required: isCalculatedHere,
    },
    academicPolicyVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicPolicyVersionModel",
      required: isGraded,
    },
    gradingScaleVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "GradingScaleVersionModel",
      required: isGraded,
    },
    componentScores: {
      type: [
        new mongoose.Schema(
          {
            componentId: mongoose.Schema.Types.ObjectId, // AssessmentSchemeVersion components._id; no ref.
            weightPercent: Number,
            score: Number,
            maximum: Number,
            weightedScore: Number,
            contributingResultIds: {
              type: [
                {
                  type: mongoose.Schema.Types.ObjectId,
                  ref: "AssessmentResultModel",
                },
              ],
              default: [],
            },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    totalScore: Number, // Out of the grading scale's maximumScore.
    roundedScore: Number, // Rounded once, before band lookup.
    gradeBandId: mongoose.Schema.Types.ObjectId, // GradingScaleVersion bands._id; no ref.
    specialGradeId: mongoose.Schema.Types.ObjectId, // GradingScaleVersion specialGrades._id (I, W); no ref.
    // Copied from the band so history stays readable.
    gradeLabel: { type: String, trim: true },
    gradePoint: Number,
    isPassing: { type: String, enum: ["yes", "no"], required: isGraded },
    countsTowardGpa: { type: String, enum: ["yes", "no"], required: isGraded },
    creditApplications: {
      type: [
        new mongoose.Schema(
          {
            enrollmentId: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "StudentProgramEnrollmentModel",
            },
            curriculumVersionId: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "CurriculumVersionModel",
            },
            requirementId: mongoose.Schema.Types.ObjectId, // Embedded requirements._id; no ref.
            credits: Number,
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    version: { type: Number, default: 1 },
    previousResultId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CourseResultModel",
    },
    current: { type: String, enum: ["yes", "no"], default: "yes" },
    status: {
      type: String,
      enum: ["draft", "calculated", "submitted", "approved", "superseded"],
      default: "draft",
    },
    approvedAt: Date, // Set by the batch 9 grade report workflow.
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    // Version 2 and later exist only because an approved grade was corrected.
    changeReason: {
      type: String,
      trim: true,
      required: function () {
        return this.version > 1;
      },
    },
    // Set on versions created by an approved grade change.
    gradeChangeRequestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "GradeChangeRequestModel",
    },
    sourceSystem: { type: String, trim: true },
    externalId: { type: String, trim: true },
    importBatchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ImportBatchModel",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

courseResultSchema.index(
  { tenantId: 1, studentCourseRegistrationId: 1 },
  { unique: true, partialFilterExpression: { current: "yes" } },
);
courseResultSchema.index(
  { tenantId: 1, studentCourseRegistrationId: 1, version: 1 },
  { unique: true },
);
courseResultSchema.index({ tenantId: 1, courseOfferingId: 1, status: 1 });
courseResultSchema.index({
  tenantId: 1,
  studentId: 1,
  academicTermId: 1,
  status: 1,
});
courseResultSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const CourseResultModel = mongoose.model(
  "CourseResultModel",
  courseResultSchema,
);
module.exports = CourseResultModel;
