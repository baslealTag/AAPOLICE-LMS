const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");

const programSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    code: { type: String, trim: true, lowercase: true },
    name: multilingualRequired,
    academicLevels: [
      // TVET, Undergraduate, Graduate, Postgraduate, etc.
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "AcademicLevelModel",
        required: true,
      },
    ],
    programType: {
      // Fast-track, Regular, Part-time, etc.
      type: mongoose.Schema.Types.ObjectId,
      ref: "ProgramTypeModel",
      required: true,
    },
    awardTitle: multilingualOptional,
    // False for entry or intermediate programs that cannot be the final award destination.
    isAwardDestination: {
      type: String,
      enum: ["yes", "no"],
      default: "yes",
    },
    organizationUnitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
    },
    // Controller values: draft, active, retired.
    status: {
      type: String,
      enum: ["draft", "active", "retired"],
      default: "draft",
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "UserModel" },
  },
  { timestamps: true, optimisticConcurrency: true },
);

programSchema.index({ tenantId: 1, code: 1 }, { unique: true });
programSchema.index({ tenantId: 1, organizationUnitId: 1, status: 1 });

const ProgramModel = mongoose.model("ProgramModel", programSchema);
module.exports = ProgramModel;
