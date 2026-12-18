const mongoose = require("mongoose");

// A recurring weekly slot. Times are local wall-clock minutes from midnight in
// the tenant's time zone; generated ClassSessions store UTC instants. Clash
// checks (space, instructor, class group) are publication-service work.
const timetableEntrySchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    academicTermId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicTermModel",
    },
    courseOfferingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CourseOfferingModel",
    },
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
      default: [], // Empty = all of the offering's groups.
    },
    teachingAssignmentIds: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "TeachingAssignmentModel",
        },
      ],
      default: [],
    },
    learningSpaceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LearningSpaceModel",
    },
    dayOfWeek: { type: Number, min: 1, max: 7 }, // 1 = Monday
    startMinute: { type: Number, min: 0, max: 1440 }, // 510 = 08:30
    endMinute: { type: Number, min: 0, max: 1440 },
    weekInterval: { type: Number, default: 1 }, // 2 = alternate weeks
    validFrom: Date,
    validUntil: Date,
    excludedDates: { type: [Date], default: [] },
    // A published change creates a new entry; past sessions keep the old one.
    version: { type: Number, default: 1 },
    previousEntryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TimetableEntryModel",
    },
    status: {
      type: String,
      enum: ["draft", "published", "cancelled"],
      default: "draft",
    },
    publishedAt: Date,
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

timetableEntrySchema.index({
  tenantId: 1,
  academicTermId: 1,
  learningSpaceId: 1,
  dayOfWeek: 1,
  startMinute: 1,
});
timetableEntrySchema.index({
  tenantId: 1,
  academicTermId: 1,
  teachingAssignmentIds: 1,
  dayOfWeek: 1,
});
timetableEntrySchema.index({
  tenantId: 1,
  academicTermId: 1,
  classGroupIds: 1,
  dayOfWeek: 1,
});
timetableEntrySchema.index({ tenantId: 1, courseOfferingId: 1, status: 1 });

const TimetableEntryModel = mongoose.model(
  "TimetableEntryModel",
  timetableEntrySchema,
);
module.exports = TimetableEntryModel;
