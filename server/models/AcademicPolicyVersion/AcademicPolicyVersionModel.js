const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");

const academicPolicyVersionSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    code: { type: String, trim: true, lowercase: true },
    version: { type: Number, default: 1 },
    name: multilingualRequired,
    description: multilingualOptional,
    // Responsible unit, not an implicit descendant-program access rule.
    organizationUnitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
    },
    // Empty scope arrays mean unrestricted in the authorized tenant context.
    programIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "ProgramModel" }],
      default: [],
    },
    academicLevelIds: {
      type: [
        { type: mongoose.Schema.Types.ObjectId, ref: "AcademicLevelModel" },
      ],
      default: [],
    },
    studyModeIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "StudyModeModel" }],
      default: [],
    },
    campusIds: {
      type: [
        { type: mongoose.Schema.Types.ObjectId, ref: "OrganizationUnitModel" },
      ],
      default: [],
    },
    gradingScaleVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "GradingScaleVersionModel",
    },
    creditLoadRules: {
      type: new mongoose.Schema(
        {
          // Local credit hours per enrollment/academic term.
          minimumCredits: Number,
          maximumCredits: Number,
          maximumCreditsWithApproval: Number,
          underloadWorkflowDefinitionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "WorkflowDefinitionModel",
          },
          overloadWorkflowDefinitionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "WorkflowDefinitionModel",
          },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    registrationRules: {
      type: new mongoose.Schema(
        {
          advisorReviewForCustomSelection: {
            type: String,
            enum: ["yes", "no"],
          },
          advisorReviewForAddDrop: { type: String, enum: ["yes", "no"] },
          allowPriorPassForCorequisites: { type: String, enum: ["yes", "no"] },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    gpaRules: {
      type: new mongoose.Schema(
        {
          repeatHandling: {
            type: String,
            enum: ["latest", "highest", "all"],
            default: "latest",
          },
          decimalPlaces: { type: Number, default: 2 },
          roundingMode: {
            type: String,
            enum: ["none", "half_up", "floor", "ceiling"],
            default: "half_up",
          },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    standingRules: {
      type: [
        new mongoose.Schema({
          priority: Number,
          outcome: {
            type: String,
            enum: ["good_standing", "warning", "probation", "dismissal_review"],
          },
          description: multilingualOptional,
          minimumCgpa: Number,
          // Exclusive upper bound. Missing/null conditions impose no bound.
          maximumCgpa: Number,
          minimumCompletedTerms: Number,
          minimumConsecutiveProbationTerms: Number,
        }),
      ],
      default: [],
    },
    progressionRules: {
      type: [
        new mongoose.Schema({
          targetStudyYear: Number,
          minimumEarnedCredits: Number,
          minimumCgpa: Number,
          description: multilingualOptional,
        }),
      ],
      default: [],
    },
    // For suspensions about grades; misconduct is in DisciplinaryCaseModel.
    // Used by StudentAcademicStandingModel and ReadmissionRequestModel.
    readmissionRules: {
      type: new mongoose.Schema(
        {
          // Regular terms a suspended student must stay out. Copied to the
          // standing decision.
          minimumTermsOut: { type: Number, min: 1 },
          // CGPA needed to come back. The rule with the highest
          // minimumCompletedTerms reached applies. Empty = no CGPA limit.
          cgpaRules: {
            type: [
              new mongoose.Schema(
                {
                  minimumCompletedTerms: { type: Number, min: 0, required: true },
                  minimumCgpa: { type: Number, min: 0, required: true },
                },
                { _id: false },
              ),
            ],
            default: [],
          },
          // How often one enrollment may be readmitted. Empty = no limit.
          maximumReadmissions: { type: Number, min: 0 },
          // May the approver accept a student outside these rules?
          exceptionAllowed: { type: String, enum: ["yes", "no"], default: "no" },
          // Approval route. Empty = the registrar decides directly.
          workflowDefinitionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "WorkflowDefinitionModel",
          },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    // Used by GradeChangeRequestModel. Empty = no limit set.
    gradeChangeRules: {
      type: new mongoose.Schema(
        {
          appealWindowDays: Number, // Counted from the day grades are published.
          incompleteCompletionDays: Number, // Time to finish an Incomplete (I).
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    graduationRules: {
      type: new mongoose.Schema(
        {
          minimumCgpa: Number,
          minimumMajorCgpa: Number,
          // The highest minimumCgpa reached gives the distinction.
          distinctions: {
            type: [
              new mongoose.Schema(
                {
                  title: multilingualOptional, // Great Distinction, Distinction.
                  minimumCgpa: Number,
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
    validFrom: Date,
    validUntil: Date,
    previousVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicPolicyVersionModel",
    },
    status: {
      type: String,
      enum: ["draft", "active", "retired"],
      default: "draft",
    },
    publishedAt: Date,
    sourceSystem: { type: String, trim: true },
    externalId: { type: String, trim: true },
    importBatchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ImportBatchModel",
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "UserModel" },
  },
  { timestamps: true, optimisticConcurrency: true },
);

academicPolicyVersionSchema.index(
  { tenantId: 1, code: 1, version: 1 },
  { unique: true },
);
academicPolicyVersionSchema.index({
  tenantId: 1,
  code: 1,
  status: 1,
  validFrom: -1,
});
academicPolicyVersionSchema.index({
  tenantId: 1,
  gradingScaleVersionId: 1,
  status: 1,
});
academicPolicyVersionSchema.index({
  tenantId: 1,
  organizationUnitId: 1,
  status: 1,
});
// Keep scope indexes separate: a compound index cannot index parallel arrays.
academicPolicyVersionSchema.index({
  tenantId: 1,
  programIds: 1,
  status: 1,
  validFrom: -1,
});
academicPolicyVersionSchema.index({
  tenantId: 1,
  academicLevelIds: 1,
  status: 1,
});
academicPolicyVersionSchema.index({ tenantId: 1, studyModeIds: 1, status: 1 });
academicPolicyVersionSchema.index({ tenantId: 1, campusIds: 1, status: 1 });
academicPolicyVersionSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const AcademicPolicyVersionModel = mongoose.model(
  "AcademicPolicyVersionModel",
  academicPolicyVersionSchema,
);
module.exports = AcademicPolicyVersionModel;
