const mongoose = require("mongoose");
const { multilingualOptional } = require("../../utils/Language/multilingual");

// A student asking for a dormitory place for one academic year, or for one
// term of it. Approval gives no bed; HousingAllocationModel does.
const housingApplicationSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    // System-generated. Unique only when assigned so drafts may omit it;
    // controllers reject blank values.
    applicationNumber: { type: String, trim: true },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentModel",
    },
    enrollmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentProgramEnrollmentModel",
    },
    academicYearId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicYearModel",
    },
    // null = the whole academic year.
    academicTermId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicTermModel",
      default: null,
    },
    campusId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
    },
    // Ranked wishes, not promises.
    preferences: {
      type: [
        new mongoose.Schema(
          {
            rank: Number, // 1 = first choice.
            buildingCode: { type: String, trim: true, lowercase: true },
            roomType: {
              type: String,
              enum: ["single", "double", "shared", "apartment", "other"],
            },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    // Counted only when the other students ask for this student too.
    preferredRoommateIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "StudentModel" }],
      default: [],
    },
    // Private health or disability information; hidden from normal queries.
    specialNeeds: {
      type: new mongoose.Schema(
        {
          requiredFeatures: {
            type: [{ type: String, trim: true, lowercase: true }], // Same values as HousingRoom.features.
            default: [],
          },
          description: { type: String, trim: true },
          // Private upload paths.
          evidencePaths: {
            type: [{ type: String, trim: true }],
            default: [],
          },
        },
        { _id: false },
      ),
      default: undefined,
      select: false,
    },
    // Order of allocation when there are more students than beds.
    priority: {
      type: new mongoose.Schema(
        {
          score: { type: Number, default: 0 }, // Higher is allocated first.
          reasons: { type: [{ type: String, trim: true }], default: [] }, // from_outside_city, disability
          calculatedAt: Date,
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    formSubmissionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FormSubmissionModel",
    },
    workflowDefinitionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowDefinitionModel",
    },
    workflowInstanceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowInstanceModel",
    },
    // approved = may be given a bed; allocated = has one.
    status: {
      type: String,
      enum: [
        "draft",
        "submitted",
        "under_review",
        "approved",
        "waitlisted",
        "allocated",
        "rejected",
        "withdrawn",
      ],
      default: "draft",
    },
    // "no" once rejected, withdrawn or replaced by a new application.
    current: { type: String, enum: ["yes", "no"], default: "yes" },
    previousApplicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "HousingApplicationModel",
    },
    submittedAt: Date,
    withdrawnAt: Date,
    decidedAt: Date,
    decidedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    decisionNote: multilingualOptional,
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

housingApplicationSchema.index(
  { tenantId: 1, applicationNumber: 1 },
  {
    unique: true,
    partialFilterExpression: { applicationNumber: { $type: "string" } },
  },
);
// One live application per student and period.
housingApplicationSchema.index(
  { tenantId: 1, studentId: 1, academicYearId: 1, academicTermId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      current: "yes",
      studentId: { $type: "objectId" },
      academicYearId: { $type: "objectId" },
    },
  },
);
// Allocation and waiting-list order.
housingApplicationSchema.index({
  tenantId: 1,
  academicYearId: 1,
  status: 1,
  "priority.score": -1,
  submittedAt: 1,
});
housingApplicationSchema.index(
  { tenantId: 1, workflowInstanceId: 1 },
  {
    unique: true,
    partialFilterExpression: { workflowInstanceId: { $type: "objectId" } },
  },
);
housingApplicationSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const HousingApplicationModel = mongoose.model(
  "HousingApplicationModel",
  housingApplicationSchema,
);
module.exports = HousingApplicationModel;
