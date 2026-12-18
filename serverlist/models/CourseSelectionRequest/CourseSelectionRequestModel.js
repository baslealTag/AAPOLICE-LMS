const mongoose = require("mongoose");
const { multilingualOptional } = require("../../utils/Language/multilingual");

// One course change request in a term: a custom load, an add or a drop.
// A rejected request is never reopened: a revision is a new attempt linked by
// previousRequestId.
const courseSelectionRequestSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    termRegistrationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentTermRegistrationModel",
    },
    enrollmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentProgramEnrollmentModel",
    },
    academicTermId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicTermModel",
    },
    // custom = the student chooses their own full load instead of the class
    // group's normal load (additions only, removals empty).
    // add = adds courses to the registered load (removals empty).
    // drop = drops registered courses (additions empty).
    // Controllers enforce which arrays may be filled for each type.
    requestType: {
      type: String,
      enum: ["custom", "add", "drop"],
      required: true,
    },
    campaignWindowId: mongoose.Schema.Types.ObjectId, // Embedded window the request was made in.
    // Sequence of requests within this term registration: 1, 2, 3...
    attemptNumber: { type: Number, default: 1 },
    previousRequestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CourseSelectionRequestModel",
    },
    // Credits come from the student's own pinned curriculum requirement.
    additions: {
      type: [
        new mongoose.Schema(
          {
            courseOfferingId: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "CourseOfferingModel",
            },
            // Present for courses already registered (resultingLoad, removals).
            studentCourseRegistrationId: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "StudentCourseRegistrationModel",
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
    // Credits come from the student's own pinned curriculum requirement.
    removals: {
      type: [
        new mongoose.Schema(
          {
            courseOfferingId: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "CourseOfferingModel",
            },
            // Present for courses already registered (resultingLoad, removals).
            studentCourseRegistrationId: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "StudentCourseRegistrationModel",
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
    // Credits come from the student's own pinned curriculum requirement.
    // Full proposed course list after the change; limits are checked against it.
    resultingLoad: {
      type: [
        new mongoose.Schema(
          {
            courseOfferingId: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "CourseOfferingModel",
            },
            // Present for courses already registered (resultingLoad, removals).
            studentCourseRegistrationId: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "StudentCourseRegistrationModel",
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
    resultingCredits: { type: Number, default: 0 }, // System-calculated.
    creditLimitSnapshot: {
      type: new mongoose.Schema(
        {
          minimumCredits: Number,
          effectiveMaximumCredits: Number,
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    // Advisor used for routing, pinned at submission.
    advisingAssignmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentAdvisingAssignmentModel",
    },
    advisorPositionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserPositionModel",
    },
    reason: multilingualOptional,
    formSubmissionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FormSubmissionModel",
    },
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
    submittedAt: Date,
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
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

courseSelectionRequestSchema.index(
  { tenantId: 1, termRegistrationId: 1, attemptNumber: 1 },
  { unique: true },
);
courseSelectionRequestSchema.index({
  tenantId: 1,
  advisingAssignmentId: 1,
  status: 1,
});
courseSelectionRequestSchema.index({
  tenantId: 1,
  enrollmentId: 1,
  academicTermId: 1,
  status: 1,
});
courseSelectionRequestSchema.index(
  { tenantId: 1, workflowInstanceId: 1 },
  {
    unique: true,
    partialFilterExpression: { workflowInstanceId: { $type: "objectId" } },
  },
);
courseSelectionRequestSchema.index(
  { tenantId: 1, "application.idempotencyKey": 1 },
  {
    unique: true,
    partialFilterExpression: {
      "application.idempotencyKey": { $type: "string" },
    },
  },
);

const CourseSelectionRequestModel = mongoose.model(
  "CourseSelectionRequestModel",
  courseSelectionRequestSchema,
);
module.exports = CourseSelectionRequestModel;
