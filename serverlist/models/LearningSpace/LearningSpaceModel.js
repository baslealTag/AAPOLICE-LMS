const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");

// A physical or virtual room used for teaching, labs or exams.
const learningSpaceSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    code: { type: String, trim: true, lowercase: true }, // main-b-204
    name: multilingualRequired,
    campusId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
    },
    organizationUnitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
    }, // Owning unit.
    building: multilingualOptional,
    floor: { type: String, trim: true },
    roomNumber: { type: String, trim: true },
    spaceType: {
      type: String,
      enum: [
        "lecture_hall",
        "classroom",
        "laboratory",
        "workshop",
        "studio",
        "exam_hall",
        "virtual",
        "other",
      ],
    },
    capacity: Number,
    examCapacity: Number, // Spaced exam seating.
    features: {
      type: [{ type: String, trim: true, lowercase: true }], // projector, computers, accessible
      default: [],
    },
    virtualMeetingUrl: { type: String, trim: true }, // Virtual spaces only.
    bookable: { type: String, enum: ["yes", "no"], default: "yes" },
    status: {
      type: String,
      enum: ["active", "inactive", "under_maintenance"],
      default: "active",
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

learningSpaceSchema.index({ tenantId: 1, code: 1 }, { unique: true });
learningSpaceSchema.index({
  tenantId: 1,
  campusId: 1,
  spaceType: 1,
  status: 1,
});
learningSpaceSchema.index({ tenantId: 1, organizationUnitId: 1 });
learningSpaceSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const LearningSpaceModel = mongoose.model(
  "LearningSpaceModel",
  learningSpaceSchema,
);
module.exports = LearningSpaceModel;
