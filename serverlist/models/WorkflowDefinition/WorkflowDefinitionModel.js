const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");

const workflowDefinitionSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    code: { type: String, trim: true, lowercase: true },
    version: { type: Number, default: 1 },
    name: multilingualRequired,
    description: multilingualOptional,
    // A department-specific definition can override a tenant-wide definition.
    organizationUnitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
    },
    steps: {
      type: [
        new mongoose.Schema(
          {
            // The organizational unit responsible for this approval step.
            orgunitId: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "OrganizationUnitModel",
              required: true,
            },
            role: multilingualOptional,
            description: multilingualOptional,
            step: { type: Number, required: true },
            documentRequirement: {
              type: String,
              enum: [
                "not_required",
                "mandatory_on_approval",
                "mandatory_on_rejection",
                "mandatory_always",
              ],
              default: "not_required",
            },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    status: {
      type: String,
      enum: ["draft", "published", "retired"],
      default: "draft",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

workflowDefinitionSchema.index(
  { tenantId: 1, code: 1, version: 1 },
  { unique: true },
);
workflowDefinitionSchema.index({
  tenantId: 1,
  organizationUnitId: 1,
  status: 1,
});

const WorkflowDefinitionModel = mongoose.model(
  "WorkflowDefinitionModel",
  workflowDefinitionSchema,
);
module.exports = WorkflowDefinitionModel;
