const mongoose = require("mongoose");
const { multilingualOptional } = require("../../utils/Language/multilingual");

// A request to change one approved course grade: a student appeal, an
// instructor correction, or completing an Incomplete. The old CourseResult is
// never edited; applying the request creates its next version.
const gradeChangeRequestSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    // System-generated. Unique only when assigned so drafts may omit it;
    // controllers reject blank values.
    requestNumber: { type: String, trim: true },
    requestType: {
      type: String,
      enum: [
        "student_appeal",
        "instructor_correction",
        "incomplete_completion",
      ],
      required: true,
    },
    // Exact approved version being questioned. The four ids after it are copied
    // from it.
    courseResultId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CourseResultModel",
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
    academicTermId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicTermModel",
      required: true,
    },
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
      required: true,
    },
    reasonCategory: {
      type: String,
      enum: [
        "calculation_error",
        "data_entry_error",
        "missing_assessment",
        "marking_dispute",
        "incomplete_work_submitted",
        "other",
      ],
    },
    reason: multilingualOptional,
    // Assessment results the request disputes; empty means the whole grade.
    disputedAssessmentResultIds: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "AssessmentResultModel",
        },
      ],
      default: [],
    },
    // Private upload paths.
    attachmentEvidence: {
      type: [{ type: String, trim: true }],
      default: [],
    },
    // Copied at submission so the request stays readable later.
    currentGrade: {
      type: new mongoose.Schema(
        {
          resultVersion: Number,
          roundedScore: Number,
          gradeLabel: { type: String, trim: true },
          gradePoint: Number,
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    // Set by the instructor or reviewer, never by the student.
    proposedGrade: {
      type: new mongoose.Schema(
        {
          totalScore: Number,
          roundedScore: Number,
          gradeBandId: mongoose.Schema.Types.ObjectId, // GradingScaleVersion bands._id; no ref.
          specialGradeId: mongoose.Schema.Types.ObjectId, // GradingScaleVersion specialGrades._id; no ref.
          gradeLabel: { type: String, trim: true },
          gradePoint: Number,
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    filingDeadlineAt: Date, // Last allowed submission time, from the policy gradeChangeRules.
    submittedAt: Date,
    withdrawnAt: Date,
    attemptNumber: { type: Number, default: 1 }, // Per course registration.
    previousRequestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "GradeChangeRequestModel",
    },
    workflowDefinitionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowDefinitionModel",
    },
    workflowInstanceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowInstanceModel",
    },
    decision: {
      type: new mongoose.Schema(
        {
          decidedAt: Date,
          decidedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UserModel",
          },
          note: multilingualOptional, // Explanation shown to the student.
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    application: {
      type: new mongoose.Schema(
        {
          idempotencyKey: { type: String, trim: true },
          // New CourseResult version created by this request.
          resultingCourseResultId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "CourseResultModel",
          },
          // Issued transcripts that showed the old grade and need replacing.
          affectedDocumentIds: {
            type: [
              {
                type: mongoose.Schema.Types.ObjectId,
                ref: "IssuedDocumentModel",
              },
            ],
            default: [],
          },
          appliedAt: Date,
          appliedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UserModel",
          },
          failureReasons: { type: [{ type: String, trim: true }], default: [] },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    status: {
      type: String,
      enum: [
        "draft",
        "submitted",
        "under_review",
        "approved",
        "rejected",
        "withdrawn",
        "applied",
        "failed",
      ],
      default: "draft",
    },
    // "yes" while the request can still change the grade. The service sets "no"
    // when it is applied, rejected or withdrawn.
    open: { type: String, enum: ["yes", "no"], default: "yes" },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

gradeChangeRequestSchema.index(
  { tenantId: 1, requestNumber: 1 },
  {
    unique: true,
    partialFilterExpression: { requestNumber: { $type: "string" } },
  },
);
// Two open requests must never change the same grade at once.
gradeChangeRequestSchema.index(
  { tenantId: 1, studentCourseRegistrationId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      open: "yes",
      studentCourseRegistrationId: { $type: "objectId" },
    },
  },
);
gradeChangeRequestSchema.index({ tenantId: 1, courseResultId: 1 });
gradeChangeRequestSchema.index({ tenantId: 1, studentId: 1, status: 1 });
gradeChangeRequestSchema.index({ tenantId: 1, courseOfferingId: 1, status: 1 });
gradeChangeRequestSchema.index({ tenantId: 1, academicTermId: 1, status: 1 });
gradeChangeRequestSchema.index(
  { tenantId: 1, workflowInstanceId: 1 },
  {
    unique: true,
    partialFilterExpression: { workflowInstanceId: { $type: "objectId" } },
  },
);
gradeChangeRequestSchema.index(
  { tenantId: 1, "application.idempotencyKey": 1 },
  {
    unique: true,
    partialFilterExpression: {
      "application.idempotencyKey": { $type: "string" },
    },
  },
);

const GradeChangeRequestModel = mongoose.model(
  "GradeChangeRequestModel",
  gradeChangeRequestSchema,
);
module.exports = GradeChangeRequestModel;
