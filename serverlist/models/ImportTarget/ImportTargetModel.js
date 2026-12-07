const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");

const importTargetSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    code: {
      type: String,
      trim: true,
      lowercase: true,
    },
    version: {
      type: Number,
      default: 1,
    },
    name: multilingualRequired,
    description: multilingualOptional,
    fields: {
      type: [
        new mongoose.Schema(
          {
            key: {
              type: String,
              trim: true,
              lowercase: true,
            },
            label: multilingualRequired,
            description: multilingualOptional,
            headerAliases: {
              type: [String],
              default: [],
            },
            exampleValue: {
              type: String,
              trim: true,
            },
            dataType: {
              type: String,
              enum: [
                "text",
                "number",
                "date",
                "yes_no",
                "lookup",
                "media_path",
              ],
              default: "text",
            },
            // The registered handler resolves lookup keys within the batch tenant.
            lookupKey: {
              type: String,
              trim: true,
              lowercase: true,
            },
            requiredOnCreate: {
              type: Boolean,
              default: false,
            },
            displayOrder: {
              type: Number,
              default: 0,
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

importTargetSchema.index(
  { tenantId: 1, code: 1, version: 1 },
  { unique: true },
);

importTargetSchema.index({ tenantId: 1, status: 1, "name.en": 1 });

const ImportTargetModel = mongoose.model(
  "ImportTargetModel",
  importTargetSchema,
);
module.exports = ImportTargetModel;
