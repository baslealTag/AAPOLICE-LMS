const mongoose = require("mongoose");
const { multilingualOptional } = require("../../utils/Language/multilingual");

// One actual dated meeting, generated from a timetable entry or added ad hoc.
const classSessionSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    courseOfferingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CourseOfferingModel",
    },
    academicTermId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicTermModel",
    },
    timetableEntryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TimetableEntryModel",
    }, // Empty for ad hoc.
    component: {
      type: String,
      enum: ["lecture", "lab", "tutorial", "practical"],
    },
    classGroupIds: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "StudentClassGroupModel",
        },
      ],
      default: [],
    },
    startsAt: Date, // UTC
    endsAt: Date,
    learningSpaceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LearningSpaceModel",
    },
    // Who actually taught, including a substitute's assignment.
    teachingAssignmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TeachingAssignmentModel",
    },
    // Plan version the unit was taken from; unit _ids survive cloning, so this
    // pins history and lets the unit be resolved and validated.
    courseTeachingPlanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CourseTeachingPlanModel",
    },
    teachingPlanUnitId: mongoose.Schema.Types.ObjectId, // Embedded units._id in courseTeachingPlanId; no ref.
    status: {
      type: String,
      enum: ["scheduled", "held", "cancelled", "rescheduled"],
      default: "scheduled",
    },
    rescheduledToId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ClassSessionModel",
    },
    cancellationReason: multilingualOptional,
    attendance: {
      type: new mongoose.Schema(
        {
          state: {
            type: String,
            enum: ["open", "closed", "locked"],
            default: "closed",
          },
          openedAt: Date,
          closedAt: Date,
          takenBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UserModel",
          },
          method: { type: String, enum: ["manual", "code", "qr"] },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

// Rerunning session generation cannot duplicate a meeting.
classSessionSchema.index(
  { tenantId: 1, timetableEntryId: 1, startsAt: 1 },
  {
    unique: true,
    partialFilterExpression: { timetableEntryId: { $type: "objectId" } },
  },
);
classSessionSchema.index({ tenantId: 1, courseOfferingId: 1, startsAt: 1 });
classSessionSchema.index({ tenantId: 1, learningSpaceId: 1, startsAt: 1 });
classSessionSchema.index({ tenantId: 1, teachingAssignmentId: 1, startsAt: 1 });
classSessionSchema.index({
  tenantId: 1,
  academicTermId: 1,
  status: 1,
  startsAt: 1,
});

const ClassSessionModel = mongoose.model(
  "ClassSessionModel",
  classSessionSchema,
);
module.exports = ClassSessionModel;
