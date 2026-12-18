const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");

// A class/section of one program stage in one actual term, e.g. Electrical
// Engineering Year 4, Class A. Cohort remains the intake. Membership is held
// by StudentTermRegistrationModel.classGroupId, one record per term.
const studentClassGroupSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    code: {
      type: String,
      trim: true,
      lowercase: true,
    }, // ee-y4-a-2027s1
    name: multilingualRequired,
    description: multilingualOptional,
    academicTermId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicTermModel",
    },
    programId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ProgramModel",
    },
    curriculumVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CurriculumVersionModel",
    },
    // Embedded CurriculumVersion studyPeriods._id being studied this term; no ref.
    // Offerings planned for this group form the normal-term course load.
    studyPeriodId: mongoose.Schema.Types.ObjectId,
    academicLevelId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicLevelModel",
    },
    studyModeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudyModeModel",
    },
    campusId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
    },
    // Responsible department.
    organizationUnitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
    },
    cohortIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "CohortModel" }],
      default: [],
    },
    sectionLabel: { type: String, trim: true }, // A, B, ...
    capacity: Number,
    // Same students' group in the previous term.
    previousClassGroupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentClassGroupModel",
    },
    status: {
      type: String,
      enum: ["draft", "active", "closed", "cancelled"],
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

studentClassGroupSchema.index(
  { tenantId: 1, academicTermId: 1, code: 1 },
  { unique: true },
);
studentClassGroupSchema.index({
  tenantId: 1,
  academicTermId: 1,
  programId: 1,
  studyPeriodId: 1,
  status: 1,
});
studentClassGroupSchema.index({
  tenantId: 1,
  academicTermId: 1,
  campusId: 1,
  studyModeId: 1,
});
studentClassGroupSchema.index({ tenantId: 1, cohortIds: 1, academicTermId: 1 });
studentClassGroupSchema.index({ tenantId: 1, previousClassGroupId: 1 });
studentClassGroupSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const StudentClassGroupModel = mongoose.model(
  "StudentClassGroupModel",
  studentClassGroupSchema,
);
module.exports = StudentClassGroupModel;
