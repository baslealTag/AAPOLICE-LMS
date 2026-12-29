const mongoose = require("mongoose");

const studentProgramEnrollmentSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "StudentModel" },
    studentIdentifierId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentIdentifierModel",
    },
    enrollmentGroupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentEnrollmentGroupModel",
    },
    enrollmentNumber: { type: String, trim: true },
    programId: { type: mongoose.Schema.Types.ObjectId, ref: "ProgramModel" },
    curriculumVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CurriculumVersionModel",
    },
    // Exact admission-time policy; later placements retain their own policy pin.
    academicPolicyVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicPolicyVersionModel",
    },
    // FinancialPolicyVersion family code the student began with. Empty = the
    // policy is found by scope. Each decision keeps the exact version it used.
    // Do not edit it after the first term; add a change below.
    financialPolicyCode: { type: String, trim: true, lowercase: true },
    // Moves to another fee program, such as from cost sharing to normal
    // payment. The last approved one that has started is in force.
    financialPolicyChanges: {
      type: [
        new mongoose.Schema({
          fromPolicyCode: { type: String, trim: true, lowercase: true },
          toPolicyCode: { type: String, trim: true, lowercase: true, required: true },
          // First term under the new policy; effectiveFrom is its first day.
          academicTermId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "AcademicTermModel",
            required: true,
          },
          effectiveFrom: { type: Date, required: true },
          reason: { type: String, trim: true },
          // Copied from the policy being left when the change is approved, so a
          // later version cannot change the deal.
          openDebt: { type: String, enum: ["keep_as_debt", "pay_first"] },
          status: {
            type: String,
            enum: ["submitted", "approved", "rejected", "cancelled"],
            default: "submitted",
          },
          requestedAt: { type: Date, default: Date.now },
          requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: "UserModel" },
          decidedAt: Date,
          decidedBy: { type: mongoose.Schema.Types.ObjectId, ref: "UserModel" },
          decisionNote: { type: String, trim: true },
        }),
      ],
      default: [],
    },
    // Version in force for the first decision at admission; later decisions
    // resolve their own stage-specific version when the choice is made.
    pathwayVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ProgramPathwayVersionModel",
    },
    campusId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
    },
    admissionDate: Date,
    expectedFinishDate: Date,
    cohortId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CohortModel",
    },
    studyModeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudyModeModel",
    },
    status: {
      type: String,
      enum: [
        "admitted",
        "active",
        "on_leave",
        "suspended",
        "withdrawn",
        "completed",
        "cancelled",
        "transferred",
      ],
      default: "admitted",
    },
    completionDate: Date,
    endDate: Date,
    previousEnrollmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentProgramEnrollmentModel",
    },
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

studentProgramEnrollmentSchema.index(
  { tenantId: 1, enrollmentNumber: 1 },
  { unique: true },
);
studentProgramEnrollmentSchema.index({ tenantId: 1, studentId: 1, status: 1 });
studentProgramEnrollmentSchema.index({
  tenantId: 1,
  studentIdentifierId: 1,
  status: 1,
});
studentProgramEnrollmentSchema.index({
  tenantId: 1,
  enrollmentGroupId: 1,
  status: 1,
});
studentProgramEnrollmentSchema.index({
  tenantId: 1,
  programId: 1,
  curriculumVersionId: 1,
  status: 1,
});
studentProgramEnrollmentSchema.index({
  tenantId: 1,
  academicPolicyVersionId: 1,
  status: 1,
});
studentProgramEnrollmentSchema.index({
  tenantId: 1,
  pathwayVersionId: 1,
  status: 1,
});
studentProgramEnrollmentSchema.index({
  tenantId: 1,
  campusId: 1,
  cohortId: 1,
});
studentProgramEnrollmentSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const StudentProgramEnrollmentModel = mongoose.model(
  "StudentProgramEnrollmentModel",
  studentProgramEnrollmentSchema,
);
module.exports = StudentProgramEnrollmentModel;
