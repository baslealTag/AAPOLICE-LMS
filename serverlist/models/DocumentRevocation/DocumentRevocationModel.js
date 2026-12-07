const mongoose = require("mongoose");

const documentRevocationSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "IssuedDocumentModel",
    },
    revokedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    reason: {
      type: String,
      trim: true,
    },
    revokedAt: {
      type: Date,
      default: Date.now,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

documentRevocationSchema.index(
  {
    tenantId: 1,
    documentId: 1,
  },
  {
    unique: true,
  },
);

const DocumentRevocationModel = mongoose.model(
  "DocumentRevocationModel",
  documentRevocationSchema,
);
module.exports = DocumentRevocationModel;
