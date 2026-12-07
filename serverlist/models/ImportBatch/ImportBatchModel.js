const mongoose = require("mongoose");

const importBatchSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    templateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ImportTemplateModel",
    },
    fileAssetId: {
      type: String,
      trim: true,
    }, // Uploaded Excel media path./private/imports/2026/mech-courses-2026.xlsx
    idempotencyKey: {
      type: String,
      trim: true,
    },
    fileChecksum: {
      type: String,
      trim: true,
    },
    importedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    // Controller values: create, update, upsert.
    mode: {
      type: String,
      default: "create",
    },
    // Controller values: uploaded, validating, ready, running, completed, partial, failed, cancelled.
    status: {
      type: String,
      enum: [
        "uploaded",
        "validating",
        "ready",
        "running",
        "completed",
        "partial",
        "failed",
        "cancelled",
      ],
      default: "uploaded",
    },
    totalRows: {
      type: Number,
      default: 0,
    },
    successfulRows: {
      type: Number,
      default: 0,
    },
    failedRows: {
      type: Number,
      default: 0,
    },
    skippedRows: {
      type: Number,
      default: 0,
    },
    startedAt: Date,
    completedAt: Date,
    errorReportAssetId: {
      type: String,
      trim: true,
    }, // Generated import-error report media path.
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

importBatchSchema.index(
  {
    tenantId: 1,
    idempotencyKey: 1,
  },
  {
    unique: true,
  },
);

importBatchSchema.index({
  tenantId: 1,
  status: 1,
  createdAt: -1,
});

const ImportBatchModel = mongoose.model("ImportBatchModel", importBatchSchema);
module.exports = ImportBatchModel;
