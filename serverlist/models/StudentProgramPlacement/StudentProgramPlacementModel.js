const mongoose = require("mongoose");

const studentProgramPlacementSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    enrollmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentProgramEnrollmentModel",
    },
    programId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ProgramModel",
    },
    curriculumVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CurriculumVersionModel",
    },
    // Resolved stage policy, even when it is the same as the admission policy.
    academicPolicyVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicPolicyVersionModel",
    },
    previousPlacementId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentProgramPlacementModel",
    },
    pathwayId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ProgramPathwayModel",
    },
    // Date the choice was approved; may precede the placement start date.
    decisionAt: Date,
    effectiveFrom: Date,
    effectiveUntil: Date,
    status: {
      type: String,
      enum: [
        "active",
        "progressed",
        "changed",
        "completed",
        "withdrawn",
        "cancelled",
      ],
      default: "active",
    },
    workflowInstanceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowInstanceModel",
    },
    studentChoiceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentPathwayChoiceModel",
    },
    sourceSystem: {
      type: String,
      trim: true,
    },
    externalId: {
      type: String,
      trim: true,
    },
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

studentProgramPlacementSchema.index(
  { tenantId: 1, enrollmentId: 1, status: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "active" },
  },
);
studentProgramPlacementSchema.index({
  tenantId: 1,
  enrollmentId: 1,
  effectiveFrom: 1,
  _id: 1,
});
studentProgramPlacementSchema.index({ tenantId: 1, programId: 1, status: 1 });
studentProgramPlacementSchema.index({
  tenantId: 1,
  academicPolicyVersionId: 1,
  status: 1,
});
studentProgramPlacementSchema.index({ tenantId: 1, pathwayId: 1 });
studentProgramPlacementSchema.index(
  { tenantId: 1, studentChoiceId: 1 },
  {
    unique: true,
    partialFilterExpression: { studentChoiceId: { $type: "objectId" } },
  },
);
studentProgramPlacementSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const StudentProgramPlacementModel = mongoose.model(
  "StudentProgramPlacementModel",
  studentProgramPlacementSchema,
);
module.exports = StudentProgramPlacementModel;
