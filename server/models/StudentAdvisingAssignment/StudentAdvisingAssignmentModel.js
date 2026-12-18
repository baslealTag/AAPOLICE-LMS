const mongoose = require("mongoose");
const { multilingualOptional } = require("../../utils/Language/multilingual");

// An advising-eligible appointment assigned to one enrollment, class group or
// cohort. Routing precedence (service rule): enrollment > class_group > cohort;
// an active substitute wins over the primary it covers. Exactly one scope
// target is set, matching scopeType (controller check).
const studentAdvisingAssignmentSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    // Appointment with advisingEligible = yes (controller check).
    userPositionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserPositionModel",
    },
    advisorUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    scopeType: {
      type: String,
      enum: ["enrollment", "class_group", "cohort"],
    },
    enrollmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentProgramEnrollmentModel",
    },
    classGroupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentClassGroupModel",
    },
    cohortId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CohortModel",
    },
    // Required for cohort scope.
    programId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ProgramModel",
    },
    // Optional term limit.
    academicTermId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicTermModel",
    },
    validFrom: Date,
    validUntil: Date,
    role: {
      type: String,
      enum: ["primary", "substitute"],
      default: "primary",
    },
    substituteForId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentAdvisingAssignmentModel",
    },
    status: {
      type: String,
      enum: ["active", "ended", "cancelled"],
      default: "active",
    },
    reason: multilingualOptional,
    sourceSystem: { type: String, trim: true },
    externalId: { type: String, trim: true },
    importBatchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ImportBatchModel",
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

studentAdvisingAssignmentSchema.index({
  tenantId: 1,
  scopeType: 1,
  enrollmentId: 1,
  status: 1,
});
studentAdvisingAssignmentSchema.index({
  tenantId: 1,
  scopeType: 1,
  classGroupId: 1,
  status: 1,
});
studentAdvisingAssignmentSchema.index({
  tenantId: 1,
  scopeType: 1,
  cohortId: 1,
  programId: 1,
  status: 1,
});
studentAdvisingAssignmentSchema.index({
  tenantId: 1,
  userPositionId: 1,
  status: 1,
});
studentAdvisingAssignmentSchema.index({
  tenantId: 1,
  advisorUserId: 1,
  status: 1,
});
// One active primary per scope target. The service still rejects overlapping
// dates; this index catches the common case and makes routing deterministic.
studentAdvisingAssignmentSchema.index(
  { tenantId: 1, scopeType: 1, enrollmentId: 1, role: 1 },
  {
    unique: true,
    partialFilterExpression: {
      scopeType: "enrollment",
      role: "primary",
      status: "active",
      enrollmentId: { $type: "objectId" },
    },
  },
);
studentAdvisingAssignmentSchema.index(
  { tenantId: 1, scopeType: 1, classGroupId: 1, role: 1 },
  {
    unique: true,
    partialFilterExpression: {
      scopeType: "class_group",
      role: "primary",
      status: "active",
      classGroupId: { $type: "objectId" },
    },
  },
);
studentAdvisingAssignmentSchema.index(
  { tenantId: 1, scopeType: 1, cohortId: 1, programId: 1, role: 1 },
  {
    unique: true,
    partialFilterExpression: {
      scopeType: "cohort",
      role: "primary",
      status: "active",
      cohortId: { $type: "objectId" },
      programId: { $type: "objectId" },
    },
  },
);
studentAdvisingAssignmentSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const StudentAdvisingAssignmentModel = mongoose.model(
  "StudentAdvisingAssignmentModel",
  studentAdvisingAssignmentSchema,
);
module.exports = StudentAdvisingAssignmentModel;
