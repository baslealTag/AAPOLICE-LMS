const mongoose = require("mongoose");
const { multilingualOptional } = require("../../utils/Language/multilingual");

// A request to count earlier or outside study toward one program enrollment.
// It never creates a CourseResult: nobody took the course in an offering here.
const academicCreditRecognitionSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    // System-generated. Unique only when assigned so drafts may omit it;
    // controllers reject blank values.
    requestNumber: { type: String, trim: true },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentModel",
    },
    // Program that receives the credits.
    enrollmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentProgramEnrollmentModel",
    },
    curriculumVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CurriculumVersionModel",
    },
    recognitionType: {
      type: String,
      enum: [
        "external_transfer", // Courses passed at another institution.
        "internal_transfer", // Courses passed in another program here.
        "prior_learning", // Work experience or challenge exam.
        "exemption", // Requirement waived.
        "substitution", // Another course accepted for the requirement.
      ],
    },
    // external_transfer only.
    sourceInstitution: {
      type: new mongoose.Schema(
        {
          name: multilingualOptional,
          country: { type: String, trim: true },
          programName: multilingualOptional,
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    // internal_transfer only.
    sourceEnrollmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentProgramEnrollmentModel",
    },
    // One entry per curriculum requirement to satisfy, each decided separately.
    lines: {
      type: [
        new mongoose.Schema({
          // Embedded CurriculumVersion requirements._id; no ref.
          requirementId: mongoose.Schema.Types.ObjectId,
          // Several source courses may together satisfy one requirement.
          sourceCourses: {
            type: [
              new mongoose.Schema(
                {
                  code: { type: String, trim: true },
                  name: multilingualOptional,
                  credits: Number, // As awarded by the source.
                  gradeLabel: { type: String, trim: true },
                  completedAt: Date,
                  // Set when the course was passed in this university.
                  courseResultId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "CourseResultModel",
                  },
                },
                { _id: false },
              ),
            ],
            default: [],
          },
          recognizedCredits: Number, // Never above the requirement's credits.
          // Recognized grade; used only when countsTowardGpa is yes.
          gradeLabel: { type: String, trim: true },
          gradePoint: Number,
          countsTowardGpa: {
            type: String,
            enum: ["yes", "no"],
            default: "no",
          },
          decision: {
            type: String,
            enum: ["pending", "accepted", "rejected"],
            default: "pending",
          },
          decisionNote: multilingualOptional,
        }),
      ],
      default: [],
    },
    totalRecognizedCredits: { type: Number, default: 0 }, // Accepted lines only; system-calculated.
    reason: multilingualOptional,
    // Private upload paths: source transcript, course outlines, certificates.
    documentPaths: {
      type: [{ type: String, trim: true }],
      default: [],
    },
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
    // First term whose standing and progression count these credits.
    effectiveTermId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicTermModel",
    },
    previousRecognitionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicCreditRecognitionModel",
    },
    submittedAt: Date,
    withdrawnAt: Date,
    approvedAt: Date,
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    revokedAt: Date,
    revokedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    revocationReason: multilingualOptional,
    status: {
      type: String,
      enum: [
        "draft",
        "submitted",
        "under_review",
        "approved",
        "rejected",
        "withdrawn",
        "revoked",
      ],
      default: "draft",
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

academicCreditRecognitionSchema.index(
  { tenantId: 1, requestNumber: 1 },
  {
    unique: true,
    partialFilterExpression: { requestNumber: { $type: "string" } },
  },
);
academicCreditRecognitionSchema.index({
  tenantId: 1,
  enrollmentId: 1,
  status: 1,
});
// Lookup only. The service checks that a requirement is recognized once,
// because an index cannot see each line's decision.
academicCreditRecognitionSchema.index({
  tenantId: 1,
  enrollmentId: 1,
  "lines.requirementId": 1,
});
academicCreditRecognitionSchema.index({ tenantId: 1, studentId: 1, status: 1 });
academicCreditRecognitionSchema.index(
  { tenantId: 1, workflowInstanceId: 1 },
  {
    unique: true,
    partialFilterExpression: { workflowInstanceId: { $type: "objectId" } },
  },
);
academicCreditRecognitionSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const AcademicCreditRecognitionModel = mongoose.model(
  "AcademicCreditRecognitionModel",
  academicCreditRecognitionSchema,
);
module.exports = AcademicCreditRecognitionModel;
