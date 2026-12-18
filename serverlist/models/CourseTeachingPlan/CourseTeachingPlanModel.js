const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");

// Versioned plan of units/topics. A published plan is not edited; a change
// creates a new version.
const courseTeachingPlanSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    eLearningCourseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ELearningCourseModel",
    },
    courseOfferingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CourseOfferingModel",
    },
    version: { type: Number, default: 1 },
    previousVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CourseTeachingPlanModel",
    },
    // Units keep their automatic _id across cloned plan versions so materials,
    // sessions and assessments still point at the right unit.
    units: {
      type: [
        new mongoose.Schema({
          sequence: Number,
          title: multilingualRequired,
          description: multilingualOptional,
          // Embedded CourseVersion learningOutcomes._id values; no ref.
          learningOutcomeIds: {
            type: [mongoose.Schema.Types.ObjectId],
            default: [],
          },
          plannedWeek: Number,
          // Planned dates for the whole unit; activities hold the exact times.
          plannedStartDate: Date,
          plannedEndDate: Date,
          plannedHours: Number,
          topics: {
            type: [
              new mongoose.Schema({
                sequence: Number,
                title: multilingualRequired,
              }),
            ],
            default: [],
          },
          // Optional. A unit can have many activities, and each activity can be
          // scheduled on many dates.
          activities: {
            type: [
              new mongoose.Schema(
                {
                  type: {
                    type: String,
                    enum: [
                      "lecture",
                      "lab",
                      "tutorial",
                      "self_study",
                      "field_work",
                      "assessment",
                    ],
                  },
                  description: multilingualOptional,
                  // Total planned hours; useful for self_study with no fixed times.
                  hours: Number,
                  // Planned date and time of each occurrence, stored as UTC dates.
                  schedule: {
                    type: [
                      new mongoose.Schema(
                        {
                          plannedStartAt: Date,
                          plannedEndAt: Date,
                          // Set when the activity is held in a dated class session.
                          classSessionId: {
                            type: mongoose.Schema.Types.ObjectId,
                            ref: "ClassSessionModel",
                          },
                          note: multilingualOptional,
                        },
                        { _id: false },
                      ),
                    ],
                    default: [],
                  },
                },
                { _id: false },
              ),
            ],
            default: [],
          },
        }),
      ],
      default: [],
    },
    status: {
      type: String,
      enum: ["draft", "published", "superseded"],
      default: "draft",
    },
    publishedAt: Date,
    publishedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    approvalWorkflowInstanceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowInstanceModel",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

courseTeachingPlanSchema.index(
  { tenantId: 1, eLearningCourseId: 1, version: 1 },
  { unique: true },
);
// One published plan per workspace.
courseTeachingPlanSchema.index(
  { tenantId: 1, eLearningCourseId: 1 },
  { unique: true, partialFilterExpression: { status: "published" } },
);

const CourseTeachingPlanModel = mongoose.model(
  "CourseTeachingPlanModel",
  courseTeachingPlanSchema,
);
module.exports = CourseTeachingPlanModel;
