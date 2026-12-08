const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    personId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PersonModel",
    },
    // profilePictureAssetId: { // duplication already have this on personModel
    //   type: String,
    //   trim: true,
    // }, // Profile picture media upload path.
    sourceSystem: {
      type: String,
      trim: true,
    },
    externalId: {
      type: String,
      trim: true,
    },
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

studentSchema.index(
  {
    tenantId: 1,
    personId: 1,
  },
  {
    unique: true,
  },
);

studentSchema.index(
  {
    tenantId: 1,
    sourceSystem: 1,
    externalId: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: {
        $type: "string",
      },
      externalId: {
        $type: "string",
      },
    },
  },
);

const StudentModel = mongoose.model("StudentModel", studentSchema);
module.exports = StudentModel;
