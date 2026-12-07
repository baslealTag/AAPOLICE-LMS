const mongoose = require("mongoose");

const programPathwaySchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    versionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ProgramPathwayVersionModel",
    },
    fromProgramId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ProgramModel",
    },
    toProgramId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ProgramModel",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

programPathwaySchema.index(
  { tenantId: 1, versionId: 1, fromProgramId: 1, toProgramId: 1 },
  { unique: true },
);
programPathwaySchema.index({ tenantId: 1, versionId: 1, fromProgramId: 1 });
programPathwaySchema.index({ tenantId: 1, versionId: 1, toProgramId: 1 });

const ProgramPathwayModel = mongoose.model(
  "ProgramPathwayModel",
  programPathwaySchema,
);

module.exports = ProgramPathwayModel;
