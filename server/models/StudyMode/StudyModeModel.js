const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");

const studyModeSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    // Stable key such as regular, extension or evening; unique per university.
    code: { type: String, trim: true, lowercase: true, required: true },
    name: multilingualRequired, // regular, extension, evening, weekend, online, etc.
    description: multilingualOptional,
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

studyModeSchema.index({ tenantId: 1, code: 1 }, { unique: true });
studyModeSchema.index({ tenantId: 1, status: 1, "name.en": 1 });

const StudyModeModel = mongoose.model("StudyModeModel", studyModeSchema);
module.exports = StudyModeModel;
