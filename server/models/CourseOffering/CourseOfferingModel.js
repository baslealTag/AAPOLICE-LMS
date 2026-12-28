const mongoose = require("mongoose");

// One CourseVersion actually taught in one term as one section.
const courseOfferingSchema = new mongoose.Schema(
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
    }, // eeng4101-a
    academicTermId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicTermModel",
      required: true,
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CourseModel",
    },
    courseVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CourseVersionModel",
    },
    // Delivering unit.
    offeringUnitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
      required: true,
    },
    campusId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
    },
    studyModeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudyModeModel",
    },
    sectionLabel: { type: String, trim: true },
    deliveryMode: {
      type: String,
      enum: ["in_person", "online", "blended"],
      default: "in_person",
    },
    // Class groups this offering is planned for (normal-term load).
    classGroupIds: {
      type: [
        { type: mongoose.Schema.Types.ObjectId, ref: "StudentClassGroupModel" },
      ],
      default: [],
    },
    // Which curriculum requirement an enrollment in this offering can count toward.
    // Awarded credits still come from the student's own pinned curriculum.
    curriculumRequirements: {
      type: [
        new mongoose.Schema(
          {
            curriculumVersionId: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "CurriculumVersionModel",
            },
            // Embedded CurriculumVersion requirements._id; no ref.
            requirementId: mongoose.Schema.Types.ObjectId,
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    capacity: { type: Number, default: null }, // null = unlimited
    // System counter changed only with course registrations, for atomic capacity checks.
    enrolledCount: { type: Number, default: 0 },
    startDate: Date,
    endDate: Date,
    status: {
      type: String,
      enum: [
        "planned",
        "open",
        "closed",
        "in_progress",
        "completed",
        "cancelled",
      ],
      default: "planned",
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

courseOfferingSchema.index(
  { tenantId: 1, academicTermId: 1, code: 1 },
  { unique: true },
);
courseOfferingSchema.index(
  {
    tenantId: 1,
    academicTermId: 1,
    courseVersionId: 1,
    campusId: 1,
    studyModeId: 1,
    sectionLabel: 1,
  },
  { unique: true },
);
courseOfferingSchema.index({
  tenantId: 1,
  academicTermId: 1,
  classGroupIds: 1,
  status: 1,
});
courseOfferingSchema.index({
  tenantId: 1,
  academicTermId: 1,
  offeringUnitId: 1,
  status: 1,
});
courseOfferingSchema.index({ tenantId: 1, courseId: 1, academicTermId: 1 });
courseOfferingSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const CourseOfferingModel = mongoose.model(
  "CourseOfferingModel",
  courseOfferingSchema,
);
module.exports = CourseOfferingModel;
