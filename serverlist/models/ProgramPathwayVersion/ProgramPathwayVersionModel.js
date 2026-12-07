const mongoose = require("mongoose");

const programPathwayVersionSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    entryProgramId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ProgramModel",
    },
    // The current stage at which this version governs the next choice.
    decisionProgramId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ProgramModel",
    },
    version: {
      type: Number,
      default: 1,
    },
    supersedesVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ProgramPathwayVersionModel",
    },
    // The dates control decisions at this stage, including existing students'
    // future choices; they do not change a choice already recorded.
    validFrom: Date,
    validUntil: Date,
    status: {
      type: String,
      enum: ["draft", "published", "retired"],
      default: "draft",
    },
    publishedAt: Date,
    retiredAt: Date,
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

programPathwayVersionSchema.index(
  { tenantId: 1, entryProgramId: 1, decisionProgramId: 1, version: 1 },
  { unique: true },
);
programPathwayVersionSchema.index({
  tenantId: 1,
  entryProgramId: 1,
  decisionProgramId: 1,
  status: 1,
  validFrom: -1,
});

const ProgramPathwayVersionModel = mongoose.model(
  "ProgramPathwayVersionModel",
  programPathwayVersionSchema,
);
module.exports = ProgramPathwayVersionModel;
