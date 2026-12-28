const mongoose = require("mongoose");
const { multilingualOptional } = require("../../utils/Language/multilingual");

// One course offering's grade sheet sent for approval. A rejected sheet is
// never reopened: a correction is a new attempt linked by previousSubmissionId.
const gradeReportSubmissionSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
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
    // Unit whose head approves the sheet, copied from the offering.
    offeringUnitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
      required: true,
    },
    // Instructor's assignment that carries the right to submit grades.
    teachingAssignmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TeachingAssignmentModel",
      required: true,
    },
    // supplementary = students left out of the approved regular sheet.
    submissionType: {
      type: String,
      enum: ["regular", "supplementary"],
      default: "regular",
    },
    attemptNumber: { type: Number, default: 1 }, // Counted separately for each submissionType.
    previousSubmissionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "GradeReportSubmissionModel",
    },
    // Copy of every grade on the sheet at submission. Approval applies to
    // exactly these CourseResult versions.
    entries: {
      type: [
        new mongoose.Schema(
          {
            courseResultId: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "CourseResultModel",
            },
            studentCourseRegistrationId: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "StudentCourseRegistrationModel",
            },
            studentId: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "StudentModel",
            },
            resultVersion: Number,
            roundedScore: Number,
            gradeLabel: { type: String, trim: true },
            gradePoint: Number,
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    // System-calculated from entries, for the approver's overview.
    summary: {
      type: new mongoose.Schema(
        {
          enrolledCount: Number, // Students who should have a grade.
          gradedCount: Number,
          specialGradeCount: Number, // I, W and similar.
          passedCount: Number,
          failedCount: Number,
          averageScore: Number,
          gradeDistribution: {
            type: [
              new mongoose.Schema(
                {
                  gradeLabel: { type: String, trim: true },
                  count: Number,
                },
                { _id: false },
              ),
            ],
            default: [],
          },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    note: multilingualOptional, // Instructor's explanation to the approver.
    // Private upload paths, for example a signed paper sheet.
    attachmentPaths: {
      type: [{ type: String, trim: true }],
      default: [],
    },
    dueAt: Date, // Grade submission deadline copied from the term calendar.
    submittedAt: Date,
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    withdrawnAt: Date,
    workflowDefinitionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowDefinitionModel",
    },
    workflowInstanceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowInstanceModel",
    },
    // Marking the CourseResults approved is a separate, retriable step.
    application: {
      type: new mongoose.Schema(
        {
          idempotencyKey: { type: String, trim: true },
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
    publishedAt: Date, // When students may see these official grades.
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
    // "no" once rejected, withdrawn or replaced by a newer attempt.
    current: { type: String, enum: ["yes", "no"], default: "yes" },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

// One live regular sheet per offering. Supplementary sheets may be many.
gradeReportSubmissionSchema.index(
  { tenantId: 1, courseOfferingId: 1, submissionType: 1 },
  {
    unique: true,
    partialFilterExpression: {
      current: "yes",
      submissionType: "regular",
      courseOfferingId: { $type: "objectId" },
    },
  },
);
gradeReportSubmissionSchema.index(
  { tenantId: 1, courseOfferingId: 1, submissionType: 1, attemptNumber: 1 },
  {
    unique: true,
    partialFilterExpression: { courseOfferingId: { $type: "objectId" } },
  },
);
gradeReportSubmissionSchema.index({
  tenantId: 1,
  academicTermId: 1,
  offeringUnitId: 1,
  status: 1,
});
gradeReportSubmissionSchema.index({ tenantId: 1, "entries.courseResultId": 1 });
gradeReportSubmissionSchema.index(
  { tenantId: 1, workflowInstanceId: 1 },
  {
    unique: true,
    partialFilterExpression: { workflowInstanceId: { $type: "objectId" } },
  },
);
gradeReportSubmissionSchema.index(
  { tenantId: 1, "application.idempotencyKey": 1 },
  {
    unique: true,
    partialFilterExpression: {
      "application.idempotencyKey": { $type: "string" },
    },
  },
);

const GradeReportSubmissionModel = mongoose.model(
  "GradeReportSubmissionModel",
  gradeReportSubmissionSchema,
);
module.exports = GradeReportSubmissionModel;
