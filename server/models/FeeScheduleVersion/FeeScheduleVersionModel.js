const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");
const { notNegative } = require("../../utils/notNegative");

// Versioned price list. A published version is never edited; invoices keep
// the exact version they were priced from. Money is Decimal128, not Number.
const feeScheduleVersionSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    // Stable family code; each revision has its own document ID and version.
    code: { type: String, trim: true, lowercase: true, required: true },
    version: { type: Number, default: 1 },
    name: multilingualRequired,
    description: multilingualOptional,
    // Empty unit = the whole institution. Empty year = every year, such as
    // document fees; validFrom and validUntil still apply.
    organizationUnitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
    },
    academicYearId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicYearModel",
    },
    // Empty scope arrays mean unrestricted in the authorized tenant context.
    programIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "ProgramModel" }],
      default: [],
    },
    academicLevelIds: {
      type: [
        { type: mongoose.Schema.Types.ObjectId, ref: "AcademicLevelModel" },
      ],
      default: [],
    },
    studyModeIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "StudyModeModel" }],
      default: [],
    },
    cohortIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "CohortModel" }],
      default: [],
    },
    campusIds: {
      type: [
        { type: mongoose.Schema.Types.ObjectId, ref: "OrganizationUnitModel" },
      ],
      default: [],
    },
    currency: { type: String, trim: true, uppercase: true, default: "ETB" },
    // Prices. Each entry's automatic _id is named by the invoice lines.
    items: {
      type: [
        new mongoose.Schema({
          name: multilingualRequired,
          category: {
            type: String,
            enum: [
              "tuition",
              "registration",
              "laboratory",
              "examination",
              "housing",
              "meal",
              "meal_allowance", // Monthly cash paid instead of meals.
              "document",
              "graduation",
              "penalty",
              "deposit",
              "other",
            ],
            required: true,
          },
          // What one unit of the amount buys.
          chargeBasis: {
            type: String,
            enum: [
              "per_credit",
              "per_course",
              "per_term",
              "per_year",
              "per_month",
              "per_request",
              "one_time",
            ],
            required: true,
          },
          // 0 = free.
          amount: {
            type: mongoose.Schema.Types.Decimal128,
            required: true,
            validate: notNegative,
          },
          // Price for a repeated course; empty = same as amount.
          repeatAmount: {
            type: mongoose.Schema.Types.Decimal128,
            validate: notNegative,
          },
          // For document fees: the IssuedDocument.documentType it prices.
          documentType: { type: String, trim: true, lowercase: true },
          // For housing fees: the HousingRoom.roomType it prices; empty = any room.
          roomType: {
            type: String,
            enum: ["single", "double", "shared", "apartment", "other"],
          },
          mandatory: { type: String, enum: ["yes", "no"], default: "yes" },
          refundable: { type: String, enum: ["yes", "no"], default: "no" },
        }),
      ],
      default: [],
    },
    // Percentages must total 100 (controller check). Empty = pay in full.
    installmentPlan: {
      type: [
        new mongoose.Schema(
          {
            sequence: { type: Number, required: true, min: 1 },
            percent: { type: Number, required: true, min: 0, max: 100 },
            dueDaysAfterIssue: { type: Number, required: true, min: 0 },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    lateFee: {
      type: new mongoose.Schema(
        {
          mode: {
            type: String,
            enum: ["none", "fixed", "percent"],
            default: "none",
          },
          // fixed mode
          amount: {
            type: mongoose.Schema.Types.Decimal128,
            validate: notNegative,
          },
          percent: { type: Number, min: 0 }, // percent mode, of the overdue amount
          graceDays: { type: Number, default: 0, min: 0 },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    // Share of refundable items returned after a withdrawal.
    refundRules: {
      type: [
        new mongoose.Schema(
          {
            // Counted from the term start.
            withdrawnWithinDays: { type: Number, required: true, min: 0 },
            refundPercent: { type: Number, required: true, min: 0, max: 100 },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    validFrom: Date,
    // Exclusive upper bound for pricing new invoices with this version.
    validUntil: Date,
    approvalWorkflowDefinitionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowDefinitionModel",
    },
    approvalWorkflowInstanceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowInstanceModel",
    },
    // Version 1 has none; every later version names the one before it.
    previousVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FeeScheduleVersionModel",
      required: function () {
        return this.version > 1;
      },
      validate: {
        validator: function (value) {
          return value == null || !(this.version <= 1);
        },
        message: "Version 1 cannot have a previous version",
      },
    },
    status: {
      type: String,
      enum: ["draft", "pending_approval", "published", "retired", "rejected"],
      default: "draft",
    },
    publishedAt: Date,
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

feeScheduleVersionSchema.index(
  { tenantId: 1, code: 1, version: 1 },
  { unique: true },
);
feeScheduleVersionSchema.index({
  tenantId: 1,
  academicYearId: 1,
  status: 1,
  validFrom: -1,
});
// Keep scope indexes separate: a compound index cannot index parallel arrays.
feeScheduleVersionSchema.index({ tenantId: 1, programIds: 1, status: 1 });
feeScheduleVersionSchema.index({ tenantId: 1, academicLevelIds: 1, status: 1 });
feeScheduleVersionSchema.index({ tenantId: 1, studyModeIds: 1, status: 1 });
feeScheduleVersionSchema.index({ tenantId: 1, cohortIds: 1, status: 1 });
feeScheduleVersionSchema.index({ tenantId: 1, campusIds: 1, status: 1 });
feeScheduleVersionSchema.index(
  { tenantId: 1, approvalWorkflowInstanceId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      approvalWorkflowInstanceId: { $type: "objectId" },
    },
  },
);
feeScheduleVersionSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const FeeScheduleVersionModel = mongoose.model(
  "FeeScheduleVersionModel",
  feeScheduleVersionSchema,
);
module.exports = FeeScheduleVersionModel;
