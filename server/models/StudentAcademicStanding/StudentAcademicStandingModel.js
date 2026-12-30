const mongoose = require("mongoose");
const { multilingualOptional } = require("../../utils/Language/multilingual");

// GPA, standing and progression of one enrollment at the end of one term.
// Kept as history: a grade change creates a new version, never an edit.
const studentAcademicStandingSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentModel",
    },
    enrollmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentProgramEnrollmentModel",
    },
    academicTermId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicTermModel",
    },
    termRegistrationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentTermRegistrationModel",
    },
    placementId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentProgramPlacementModel",
    },
    // Exact rules used for this evaluation.
    academicPolicyVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicPolicyVersionModel",
    },
    curriculumVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CurriculumVersionModel",
    },
    // This term only.
    termTotals: {
      type: new mongoose.Schema(
        {
          attemptedCredits: Number,
          earnedCredits: Number, // Passed courses.
          gpaCredits: Number, // Credits that count toward GPA.
          gradePoints: Number, // Sum of grade point x credits.
          gpa: { type: Number, default: null }, // null when gpaCredits is 0.
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    // From admission up to and including this term.
    cumulativeTotals: {
      type: new mongoose.Schema(
        {
          attemptedCredits: Number,
          earnedCredits: Number, // Includes recognizedCredits.
          recognizedCredits: Number, // From approved AcademicCreditRecognition.
          gpaCredits: Number,
          gradePoints: Number,
          cgpa: { type: Number, default: null },
          majorCgpa: { type: Number, default: null }, // major_compulsory courses only.
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    // Exact grade versions behind cumulativeTotals.
    courseResultIds: {
      type: [
        { type: mongoose.Schema.Types.ObjectId, ref: "CourseResultModel" },
      ],
      default: [],
    },
    creditRecognitionIds: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "AcademicCreditRecognitionModel",
        },
      ],
      default: [],
    },
    completedTerms: Number, // Including this term.
    priorConsecutiveProbationTerms: { type: Number, default: 0 }, // Before this term.
    // What the policy rules suggest. Not a decision.
    recommendation: {
      type: new mongoose.Schema(
        {
          standingRuleId: mongoose.Schema.Types.ObjectId, // AcademicPolicyVersion standingRules._id; no ref.
          // undetermined = no rule matched, so a person must decide.
          outcome: {
            type: String,
            enum: [
              "good_standing",
              "warning",
              "probation",
              "dismissal_review",
              "undetermined",
            ],
            default: "undetermined",
          },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    // The official outcome, empty until confirmed.
    decision: {
      type: new mongoose.Schema(
        {
          outcome: {
            type: String,
            enum: [
              "good_standing",
              "warning",
              "probation",
              "suspended",
              "dismissed",
            ],
          },
          // suspended only: regular terms the student must stay out, copied from
          // the policy so a later version cannot change it. The term of return
          // is chosen later, in ReadmissionRequest.
          minimumTermsOut: {
            type: Number,
            min: 1,
            required() {
              return this.outcome === "suspended";
            },
          },
          decidedAt: Date,
          decidedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UserModel",
          },
          note: multilingualOptional,
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    // Filled only when this term ends a study year.
    progression: {
      type: new mongoose.Schema(
        {
          progressionRuleId: mongoose.Schema.Types.ObjectId, // AcademicPolicyVersion progressionRules._id; no ref.
          targetStudyYear: Number,
          outcome: {
            type: String,
            enum: ["not_evaluated", "eligible", "not_eligible"],
            default: "not_evaluated",
          },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    workflowDefinitionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowDefinitionModel",
    },
    workflowInstanceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowInstanceModel",
    },
    version: { type: Number, default: 1 },
    previousStandingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentAcademicStandingModel",
    },
    current: { type: String, enum: ["yes", "no"], default: "yes" },
    calculatedAt: Date,
    status: {
      type: String,
      enum: ["calculated", "under_review", "confirmed", "superseded"],
      default: "calculated",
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

studentAcademicStandingSchema.index(
  { tenantId: 1, enrollmentId: 1, academicTermId: 1 },
  { unique: true, partialFilterExpression: { current: "yes" } },
);
studentAcademicStandingSchema.index(
  { tenantId: 1, enrollmentId: 1, academicTermId: 1, version: 1 },
  { unique: true },
);
studentAcademicStandingSchema.index({
  tenantId: 1,
  academicTermId: 1,
  current: 1,
  status: 1,
});
studentAcademicStandingSchema.index({
  tenantId: 1,
  academicTermId: 1,
  "decision.outcome": 1,
});
studentAcademicStandingSchema.index({ tenantId: 1, studentId: 1, current: 1 });
// Finds the standings a grade change makes out of date.
studentAcademicStandingSchema.index({ tenantId: 1, courseResultIds: 1 });
studentAcademicStandingSchema.index(
  { tenantId: 1, workflowInstanceId: 1 },
  {
    unique: true,
    partialFilterExpression: { workflowInstanceId: { $type: "objectId" } },
  },
);
studentAcademicStandingSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const StudentAcademicStandingModel = mongoose.model(
  "StudentAcademicStandingModel",
  studentAcademicStandingSchema,
);
module.exports = StudentAcademicStandingModel;
