const mongoose = require("mongoose");
const { multilingualOptional } = require("../../utils/Language/multilingual");

const attendanceStatuses = ["present", "late", "absent", "excused"];

// One student's attendance in one session. Changes after locking are added
// to corrections, never overwritten silently.
const attendanceRecordSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    classSessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ClassSessionModel",
    },
    studentCourseRegistrationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentCourseRegistrationModel",
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentModel",
    },
    courseOfferingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CourseOfferingModel",
    },
    status: { type: String, enum: attendanceStatuses },
    minutesLate: Number,
    excuse: {
      type: new mongoose.Schema(
        {
          reason: multilingualOptional,
          evidencePaths: { type: [{ type: String, trim: true }], default: [] }, // Private upload paths.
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
    method: { type: String, enum: ["manual", "code", "qr", "import"] },
    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    recordedAt: Date,
    corrections: {
      type: [
        new mongoose.Schema(
          {
            previousStatus: { type: String, enum: attendanceStatuses },
            newStatus: { type: String, enum: attendanceStatuses },
            changedBy: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "UserModel",
            },
            changedAt: Date,
            reason: multilingualOptional,
          },
          { _id: false },
        ),
      ],
      default: [],
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

attendanceRecordSchema.index(
  { tenantId: 1, classSessionId: 1, studentCourseRegistrationId: 1 },
  { unique: true },
);
attendanceRecordSchema.index({
  tenantId: 1,
  studentId: 1,
  courseOfferingId: 1,
  status: 1,
});
attendanceRecordSchema.index({
  tenantId: 1,
  courseOfferingId: 1,
  classSessionId: 1,
});

const AttendanceRecordModel = mongoose.model(
  "AttendanceRecordModel",
  attendanceRecordSchema,
);
module.exports = AttendanceRecordModel;
