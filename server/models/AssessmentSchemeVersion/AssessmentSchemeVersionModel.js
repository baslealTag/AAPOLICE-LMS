const mongoose = require("mongoose");
const { multilingualRequired } = require("../../utils/Language/multilingual");

// Versioned grade components of one offering. Once a marked result counts
// under a published scheme, a change needs a new version.
const assessmentSchemeVersionSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    courseOfferingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CourseOfferingModel",
    },
    version: { type: Number, default: 1 },
    previousVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AssessmentSchemeVersionModel",
    },
    // Weights must total 100 (service check). The automatic _id is what
    // AssessmentModel.schemeComponentId points at.
    components: {
      type: [
        new mongoose.Schema({
          code: { type: String, trim: true, lowercase: true },
          name: multilingualRequired,
          category: {
            type: String,
            enum: [
              "assignment",
              "quiz",
              "test",
              "midterm",
              "final_exam",
              "project",
              "lab",
              "participation",
              "other",
            ],
          },
          weightPercent: Number,
          aggregation: {
            type: String,
            enum: ["sum", "average", "best_n"],
            default: "sum",
          },
          bestN: Number,
          dropLowest: { type: Number, default: 0 },
          minimumPercentRequired: Number, // e.g. the final exam must reach 40%.
          required: { type: String, enum: ["yes", "no"], default: "yes" },
        }),
      ],
      default: [],
    },
    rounding: {
      type: new mongoose.Schema(
        {
          mode: {
            type: String,
            enum: ["half_up", "down", "none"],
            default: "half_up",
          },
          decimals: { type: Number, default: 2 },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    // Copied from the pinned academic policy for display and checks.
    gradingScaleVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "GradingScaleVersionModel",
    },
    workflowDefinitionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowDefinitionModel",
    },
    workflowInstanceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowInstanceModel",
    },
    status: {
      type: String,
      enum: ["draft", "pending_approval", "published", "superseded"],
      default: "draft",
    },
    publishedAt: Date,
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

assessmentSchemeVersionSchema.index(
  { tenantId: 1, courseOfferingId: 1, version: 1 },
  { unique: true },
);
// One published scheme per offering.
assessmentSchemeVersionSchema.index(
  { tenantId: 1, courseOfferingId: 1 },
  { unique: true, partialFilterExpression: { status: "published" } },
);

const AssessmentSchemeVersionModel = mongoose.model(
  "AssessmentSchemeVersionModel",
  assessmentSchemeVersionSchema,
);
module.exports = AssessmentSchemeVersionModel;
