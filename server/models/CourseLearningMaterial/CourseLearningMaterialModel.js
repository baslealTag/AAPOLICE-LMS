const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");

// One learning resource. "Scheduled" is published with a future availableFrom.
// Files are served through an access-checked route, never as public paths.
const courseLearningMaterialSchema = new mongoose.Schema(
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
    // Plan version the unit was taken from; unit _ids survive cloning, so this
    // pins history and lets the unit be resolved and validated.
    courseTeachingPlanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CourseTeachingPlanModel",
    },
    teachingPlanUnitId: mongoose.Schema.Types.ObjectId, // Embedded units._id in courseTeachingPlanId; no ref.
    materialType: {
      type: String,
      enum: ["file", "link", "note", "reading", "video", "other"],
    },
    title: multilingualRequired,
    description: multilingualOptional,
    body: multilingualOptional, // Rich text for notes.
    filePaths: { type: [{ type: String, trim: true }], default: [] }, // Private upload paths.
    externalUrl: { type: String, trim: true },
    sequence: Number,
    audience: {
      type: new mongoose.Schema(
        {
          // Empty = every enrolled student of the offering.
          classGroupIds: {
            type: [
              {
                type: mongoose.Schema.Types.ObjectId,
                ref: "StudentClassGroupModel",
              },
            ],
            default: [],
          },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    availableFrom: Date,
    availableUntil: Date,
    downloadable: { type: String, enum: ["yes", "no"], default: "yes" },
    // _id of the first version; shared by every version of this material.
    familyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CourseLearningMaterialModel",
    },
    version: { type: Number, default: 1 },
    previousVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CourseLearningMaterialModel",
    },
    current: { type: String, enum: ["yes", "no"], default: "yes" },
    status: {
      type: String,
      enum: ["draft", "published", "withdrawn"],
      default: "draft",
    },
    publishedAt: Date,
    publishedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    // Authoring assignment; proves manageMaterials permission at creation.
    teachingAssignmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TeachingAssignmentModel",
    },
    copiedFromId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CourseLearningMaterialModel",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

courseLearningMaterialSchema.index({
  tenantId: 1,
  eLearningCourseId: 1,
  teachingPlanUnitId: 1,
  sequence: 1,
});
courseLearningMaterialSchema.index({
  tenantId: 1,
  eLearningCourseId: 1,
  status: 1,
  availableFrom: 1,
});
courseLearningMaterialSchema.index({ tenantId: 1, previousVersionId: 1 });
// Each version number is used once per material family.
courseLearningMaterialSchema.index(
  { tenantId: 1, familyId: 1, version: 1 },
  {
    unique: true,
    partialFilterExpression: { familyId: { $type: "objectId" } },
  },
);
courseLearningMaterialSchema.index(
  { tenantId: 1, familyId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      current: "yes",
      familyId: { $type: "objectId" },
    },
  },
);

const CourseLearningMaterialModel = mongoose.model(
  "CourseLearningMaterialModel",
  courseLearningMaterialSchema,
);
module.exports = CourseLearningMaterialModel;
