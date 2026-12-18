const mongoose = require("mongoose");

// An actual enrolled course attempt. Created only after approvals are applied.
const studentCourseRegistrationSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentModel",
    },
    courseOfferingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CourseOfferingModel",
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CourseModel",
    },
    courseVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CourseVersionModel",
    },
    academicTermId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicTermModel",
    },
    classGroupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentClassGroupModel",
    },
    attemptNumber: { type: Number, default: 1 }, // One entry per program enrollment the attempt counts toward. A shared course
    // in two concurrent degrees has one registration with two applications.
    // Per student and Course.
    creditApplications: {
      type: [
        new mongoose.Schema(
          {
            enrollmentId: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "StudentProgramEnrollmentModel",
            },
            termRegistrationId: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "StudentTermRegistrationModel",
            },
            curriculumVersionId: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "CurriculumVersionModel",
            },
            requirementId: mongoose.Schema.Types.ObjectId, // Embedded requirements._id; no ref.
            credits: Number, // Receiving curriculum's local credit hours.
            status: {
              type: String,
              enum: ["applied", "removed"],
              default: "applied",
            },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    source: {
      type: String,
      enum: ["normal", "custom", "add", "administrative", "import"],
    },
    sourceRequestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CourseSelectionRequestModel",
    },
    status: {
      type: String,
      enum: ["enrolled", "dropped", "withdrawn", "completed", "cancelled"],
      default: "enrolled",
    },
    enrolledAt: Date,
    droppedAt: Date,
    withdrawnAt: Date,
    droppedByRequestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CourseSelectionRequestModel",
    },
    current: { type: String, enum: ["yes", "no"], default: "yes" },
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

studentCourseRegistrationSchema.index(
  { tenantId: 1, studentId: 1, courseOfferingId: 1 },
  { unique: true, partialFilterExpression: { current: "yes" } },
);
studentCourseRegistrationSchema.index({
  tenantId: 1,
  courseOfferingId: 1,
  status: 1,
});
studentCourseRegistrationSchema.index({
  tenantId: 1,
  studentId: 1,
  academicTermId: 1,
  status: 1,
});
studentCourseRegistrationSchema.index({
  tenantId: 1,
  "creditApplications.enrollmentId": 1,
  academicTermId: 1,
});
// One live record per attempt of a Course. Dropped, cancelled or replaced
// records (current = no) keep their number without blocking a re-add.
studentCourseRegistrationSchema.index(
  { tenantId: 1, studentId: 1, courseId: 1, attemptNumber: 1 },
  {
    unique: true,
    partialFilterExpression: {
      current: "yes",
      studentId: { $type: "objectId" },
      courseId: { $type: "objectId" },
    },
  },
);
studentCourseRegistrationSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const StudentCourseRegistrationModel = mongoose.model(
  "StudentCourseRegistrationModel",
  studentCourseRegistrationSchema,
);
module.exports = StudentCourseRegistrationModel;
