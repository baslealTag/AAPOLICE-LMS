const mongoose = require("mongoose");
const { multilingualOptional } = require("../../utils/Language/multilingual");

// One enrolled student receiving one published assessment version.
const studentAssessmentAssignmentSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    assessmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AssessmentModel",
    },
    assessmentVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AssessmentVersionModel",
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentModel",
    },
    // The enrolled course attempt that entitles the student.
    studentCourseRegistrationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentCourseRegistrationModel",
    },
    courseOfferingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CourseOfferingModel",
    },
    classGroupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentClassGroupModel",
    },
    // Individual accommodations/extensions; audited and authorized by services.
    overrides: {
      type: new mongoose.Schema(
        {
          availableFrom: Date,
          availableUntil: Date,
          dueAt: Date,
          extraMinutes: Number,
          maximumAttempts: Number,
          reason: multilingualOptional,
          approvedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UserModel",
          },
          approvedAt: Date,
        },
        { _id: false },
      ),
      default: undefined,
    },
    attemptsUsed: { type: Number, default: 0 }, // System counter.
    status: {
      type: String,
      // absent: did not come. Not 0 and not excused; staff decide what happens.
      enum: ["assigned", "excused", "absent", "revoked", "completed"],
      default: "assigned",
    },
    // "no" when replaced by an assignment to a newer version.
    current: { type: String, enum: ["yes", "no"], default: "yes" },
    assignedAt: Date,
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    revokedReason: multilingualOptional,
  },
  { timestamps: true, optimisticConcurrency: true },
);

studentAssessmentAssignmentSchema.index(
  { tenantId: 1, assessmentId: 1, studentId: 1 },
  { unique: true, partialFilterExpression: { current: "yes" } },
);
studentAssessmentAssignmentSchema.index({
  tenantId: 1,
  studentId: 1,
  status: 1,
  "overrides.dueAt": 1,
});
studentAssessmentAssignmentSchema.index({
  tenantId: 1,
  assessmentVersionId: 1,
  status: 1,
});
studentAssessmentAssignmentSchema.index({
  tenantId: 1,
  studentCourseRegistrationId: 1,
});

const StudentAssessmentAssignmentModel = mongoose.model(
  "StudentAssessmentAssignmentModel",
  studentAssessmentAssignmentSchema,
);
module.exports = StudentAssessmentAssignmentModel;
