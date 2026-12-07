const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");

const formDefinitionSchema = new mongoose.Schema(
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
            helpText: multilingualOptional,
            type: {
              type: String,
              enum: [
                "text",
                "description",
                "number",
                "date",
                "boolean",
                "select",
                "multiselect",
                "file",
              ],
              default: "text",
            },
            required: {
              type: Boolean,
              default: false,
            },
            options: {
              type: [
                new mongoose.Schema(
                  {
                    value: { type: String, trim: true },
                    label: multilingualRequired,
                  },
                  { _id: false },
                ),
              ],
              default: [],
            },
            // Configured answer/upload limits, enforced by future controllers.
            constraints: {
              type: new mongoose.Schema(
                {
                  minimumLength: Number,
                  maximumLength: Number,
                  minimumNumber: Number,
                  maximumNumber: Number,
                  earliestDate: Date,
                  latestDate: Date,
                  allowedMimeTypes: { type: [String], default: [] },
                  maximumFileSizeBytes: Number,
                  maximumFiles: Number,
                },
                { _id: false },
              ),
            },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    previousVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FormDefinitionModel",
    },
    status: {
      type: String,
      enum: ["draft", "published", "retired"],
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
formDefinitionSchema.index({ tenantId: 1, code: 1, status: 1, version: -1 });

formDefinitionSchema.index(
  {
    tenantId: 1,
    code: 1,
    version: 1,
  },
  {
    unique: true,
  },
);

const FormDefinitionModel = mongoose.model(
  "FormDefinitionModel",
  formDefinitionSchema,
);
module.exports = FormDefinitionModel;
