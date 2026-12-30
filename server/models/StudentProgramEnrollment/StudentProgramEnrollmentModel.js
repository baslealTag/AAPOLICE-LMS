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
    // Do not edit it after the first term. A later move is an approved
    // FinancialPolicyChangeRequest, which then counts instead of this.
    financialPolicyCode: { type: String, trim: true, lowercase: true },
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
