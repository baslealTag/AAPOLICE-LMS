const mongoose = require("mongoose");

const importTemplateSchema = new mongoose.Schema(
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
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ImportTargetModel",
    },
    mappings: {
      type: [
        new mongoose.Schema(
          {
            column: {
              type: String,
              trim: true,
            },
            fieldKey: {
              type: String,
              trim: true,
              lowercase: true,
            },
            required: {
              type: Boolean,
              default: false,
            },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    // Controller values: preserve, clear_optional.
    blankCellPolicy: {
      type: String,
      default: "preserve",
    },
    // Controller values: draft, published, retired.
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

importTemplateSchema.index(
  {
    tenantId: 1,
    code: 1,
    version: 1,
  },
  {
    unique: true,
  },
);

importTemplateSchema.index({ tenantId: 1, targetId: 1, status: 1 });

const ImportTemplateModel = mongoose.model(
  "ImportTemplateModel",
  importTemplateSchema,
);
module.exports = ImportTemplateModel;
