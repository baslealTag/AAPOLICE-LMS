const mongoose = require("mongoose");

const yesNo = (defaultValue) => ({
  type: String,
  enum: ["yes", "no"],
  default: defaultValue,
});

// An eligible UserPosition appointment teaching one offering.
const teachingAssignmentSchema = new mongoose.Schema(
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
    // Appointment with courseEligible = yes, valid for the period (controller check).
    userPositionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserPositionModel",
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    }, // Copied for fast access checks.
    role: {
      type: String,
      enum: [
        "primary_instructor",
        "co_instructor",
        "lab_instructor",
        "tutor",
        "teaching_assistant",
        "grader",
      ],
    },
    // Empty = all components / all of the offering's class groups.
    components: {
      type: [
        {
          type: String,
          enum: ["lecture", "lab", "tutorial", "practical"],
        },
      ],
      default: [],
    },
    classGroupIds: {
      type: [
        { type: mongoose.Schema.Types.ObjectId, ref: "StudentClassGroupModel" },
      ],
      default: [],
    },
    // Defaults follow the role (set by the service); stored explicitly for audit.
    permissions: {
      type: new mongoose.Schema(
        {
          manageMaterials: yesNo("no"),
          manageAssessments: yesNo("no"),
          grade: yesNo("no"),
          submitGrades: yesNo("no"), // Official grade report; primary instructor by default.
          takeAttendance: yesNo("no"),
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    workloadHours: Number,
    startDate: Date,
    endDate: Date,
    substituteForId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TeachingAssignmentModel",
    },
    status: {
      type: String,
      enum: ["active", "ended", "cancelled"],
      default: "active",
    },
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

teachingAssignmentSchema.index({
  tenantId: 1,
  courseOfferingId: 1,
  status: 1,
  role: 1,
});
teachingAssignmentSchema.index({ tenantId: 1, userPositionId: 1, status: 1 });
teachingAssignmentSchema.index({
  tenantId: 1,
  userId: 1,
  status: 1,
  startDate: -1,
});
// One active primary instructor per offering. Drafts missing the offering are
// outside the rule.
teachingAssignmentSchema.index(
  { tenantId: 1, courseOfferingId: 1, role: 1 },
  {
    unique: true,
    partialFilterExpression: {
      role: "primary_instructor",
      status: "active",
      courseOfferingId: { $type: "objectId" },
    },
  },
);
teachingAssignmentSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const TeachingAssignmentModel = mongoose.model(
  "TeachingAssignmentModel",
  teachingAssignmentSchema,
);
module.exports = TeachingAssignmentModel;
