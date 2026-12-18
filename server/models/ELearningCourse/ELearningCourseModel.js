const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");

// The online workspace of one CourseOffering, not a second course identity.
// Access is derived, never copied: instructors through active
// TeachingAssignments, students through current enrolled
// StudentCourseRegistrations.
const eLearningCourseSchema = new mongoose.Schema(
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
    title: multilingualRequired, // Defaults from the course version.
    description: multilingualOptional,
    coverImagePath: { type: String, trim: true }, // Cover image upload path.
    copiedFromId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ELearningCourseModel",
    }, // Previous term.
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
    },
    publishedAt: Date,
    archivedAt: Date,
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

eLearningCourseSchema.index(
  { tenantId: 1, courseOfferingId: 1 },
  { unique: true },
);
eLearningCourseSchema.index({ tenantId: 1, academicTermId: 1, status: 1 });
eLearningCourseSchema.index({ tenantId: 1, courseId: 1, academicTermId: 1 });

const ELearningCourseModel = mongoose.model(
  "ELearningCourseModel",
  eLearningCourseSchema,
);
module.exports = ELearningCourseModel;
