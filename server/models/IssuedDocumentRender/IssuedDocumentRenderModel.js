const mongoose = require("mongoose");

// One generated PDF file of an issued document. A reprint adds a new render
// and never overwrites an old one, so every PDF handed out can be verified.
const issuedDocumentRenderSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    issuedDocumentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "IssuedDocumentModel",
    },
    renderNumber: Number, // 1, 2, ... per issued document.
    reason: {
      type: String,
      enum: ["initial", "reprint", "regeneration"], // regeneration = file lost or damaged.
      default: "initial",
    },
    // Request that asked for this copy; empty for automatic slips.
    issuanceRequestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DocumentIssuanceRequestModel",
    },
    // Exact layout and code used to draw the PDF.
    letterHeaderFooterVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LetterHeaderFooterVersionModel",
    },
    transcriptFormatVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TranscriptFormatVersionModel",
    },
    renderer: {
      type: new mongoose.Schema(
        {
          code: { type: String, trim: true, lowercase: true },
          version: { type: String, trim: true },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    contentFingerprint: { type: String, trim: true }, // Must equal the issued document's fingerprint.
    filePath: { type: String, trim: true }, // Private generated PDF path.
    documentHash: { type: String, trim: true }, // SHA-256 of this exact PDF file.
    fileSizeBytes: Number,
    pageCount: Number,
    idempotencyKey: { type: String, trim: true },
    attempts: { type: Number, default: 0 },
    lastAttemptAt: Date,
    lastError: { type: String, trim: true },
    status: {
      type: String,
      enum: ["pending", "completed", "failed"],
      default: "pending",
    },
    renderedAt: Date,
    renderedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

issuedDocumentRenderSchema.index(
  { tenantId: 1, issuedDocumentId: 1, renderNumber: 1 },
  { unique: true },
);
// Finds which document an uploaded PDF belongs to.
issuedDocumentRenderSchema.index({ tenantId: 1, documentHash: 1 });
issuedDocumentRenderSchema.index({ tenantId: 1, issuanceRequestId: 1 });
issuedDocumentRenderSchema.index({ tenantId: 1, status: 1, createdAt: 1 });
issuedDocumentRenderSchema.index(
  { tenantId: 1, idempotencyKey: 1 },
  {
    unique: true,
    partialFilterExpression: { idempotencyKey: { $type: "string" } },
  },
);

const IssuedDocumentRenderModel = mongoose.model(
  "IssuedDocumentRenderModel",
  issuedDocumentRenderSchema,
);
module.exports = IssuedDocumentRenderModel;
