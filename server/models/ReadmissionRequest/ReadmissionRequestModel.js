const mongoose = require("mongoose");
const { multilingualOptional } = require("../../utils/Language/multilingual");

// A student's request to come back to a program after a suspension or a
// withdrawal. The suspension only says how long the student must stay out; this
// request names the term of return, so it is made once that term exists. The
// rules are AcademicPolicyVersion.readmissionRules.
const readmissionRequestSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    // System-generated; controllers reject blank values.
    requestNumber: { type: String, trim: true },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentModel",
      required: true,
    },
    enrollmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentProgramEnrollmentModel",
      required: true,
    },
    // Why the student was away.
    basis: {
      type: String,
      // suspension = for grades; disciplinary = for misconduct.
      enum: ["suspension", "disciplinary", "withdrawal"],
      required: true,
    },
    // suspension only: the confirmed standing that suspended the student.
    standingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentAcademicStandingModel",
      required() {
        return this.basis === "suspension";
      },
    },
    // disciplinary only: the case that suspended the student.
    disciplinaryCaseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DisciplinaryCaseModel",
      required() {
        return this.basis === "disciplinary";
      },
    },
    // First term the student may register again.
    returnTermId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicTermModel",
      required: true,
    },
    // Failed or unfinished courses the student comes back for. They decide which term fits,
    // because many courses are given only once a year.
    coursesToRepeat: {
      type: [
        new mongoose.Schema(
          {
            courseId: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "CourseModel",
              required: true,
            },
            // The failed attempt. Empty for a course left unfinished.
            courseResultId: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "CourseResultModel",
            },
            // Is there a CourseOffering in the return term? Set by the check.
            offered: { type: String, enum: ["yes", "no"] },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    // Set by the system. not_planned = the return term has no offerings yet,
    // so nobody can know. none_offered warns; it does not forbid.
    courseCheck: {
      type: new mongoose.Schema(
        {
          outcome: {
            type: String,
            enum: [
              "not_checked",
              "not_planned",
              "all_offered",
              "some_offered",
              "none_offered",
            ],
            default: "not_checked",
          },
          checkedAt: Date,
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    reason: multilingualOptional,
    // Private upload paths.
    attachmentEvidence: {
      type: [{ type: String, trim: true }],
      default: [],
    },
    // yes = outside readmissionRules. brokenRules says which rules. Both are
    // set by the system.
    exception: { type: String, enum: ["yes", "no"], default: "no" },
    brokenRules: {
      type: [
        {
          type: String,
          enum: ["returns_too_early", "cgpa_too_low", "too_many_readmissions"],
        },
      ],
      default: [],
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
          // Shown to the student. Controllers require it for an exception and
          // for an approval although none_offered.
          note: multilingualOptional,
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    status: {
      type: String,
      enum: ["submitted", "under_review", "approved", "rejected", "cancelled"],
      default: "submitted",
    },
    // "yes" while the request waits for a decision. The service sets "no" when
    // it is approved, rejected or cancelled.
    open: { type: String, enum: ["yes", "no"], default: "yes" },
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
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

readmissionRequestSchema.index(
  { tenantId: 1, requestNumber: 1 },
  {
    unique: true,
    partialFilterExpression: { requestNumber: { $type: "string" } },
  },
);
// One open request at a time, and one return for each suspension.
readmissionRequestSchema.index(
  { tenantId: 1, enrollmentId: 1 },
  { unique: true, partialFilterExpression: { open: "yes" } },
);
readmissionRequestSchema.index(
  { tenantId: 1, standingId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: "approved",
      standingId: { $type: "objectId" },
    },
  },
);
// One case can suspend several programs; each is reopened once.
readmissionRequestSchema.index(
  { tenantId: 1, disciplinaryCaseId: 1, enrollmentId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: "approved",
      disciplinaryCaseId: { $type: "objectId" },
    },
  },
);
// The registration check, and counting earlier readmissions.
readmissionRequestSchema.index({ tenantId: 1, enrollmentId: 1, status: 1 });
readmissionRequestSchema.index({ tenantId: 1, returnTermId: 1, status: 1 });
readmissionRequestSchema.index(
  { tenantId: 1, workflowInstanceId: 1 },
  {
    unique: true,
    partialFilterExpression: { workflowInstanceId: { $type: "objectId" } },
  },
);
readmissionRequestSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const ReadmissionRequestModel = mongoose.model(
  "ReadmissionRequestModel",
  readmissionRequestSchema,
);
module.exports = ReadmissionRequestModel;
