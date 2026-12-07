const mongoose = require("mongoose");

const formSubmissionSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    definitionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FormDefinitionModel",
    },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    // Answer type comes from the exact definition; controllers enforce one value shape.
    answers: {
      type: [
        new mongoose.Schema(
          {
            fieldKey: { type: String, trim: true, lowercase: true },
            textValue: String,
            numberValue: Number,
            dateValue: Date,
            booleanValue: Boolean,
            optionValue: String,
            optionValues: { type: [String], default: [] },
            // Private media upload paths answering this particular question.
            filePaths: { type: [{ type: String, trim: true }], default: [] },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    reason: {
      type: String,
      trim: true,
    },
    // Private evidence media upload paths.
    attachmentEvidence: {
      type: [{ type: String, trim: true }],
      default: [],
    },
    previousSubmissionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FormSubmissionModel",
    },
    // Controller values: draft, submitted, withdrawn.
    status: {
      type: String,
      enum: ["draft", "submitted", "withdrawn"],
      default: "draft",
    },
    submittedAt: Date,
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

formSubmissionSchema.index({
  tenantId: 1,
  definitionId: 1,
  submittedBy: 1,
  createdAt: -1,
});
formSubmissionSchema.index({
  tenantId: 1,
  definitionId: 1,
  status: 1,
  submittedAt: -1,
});
formSubmissionSchema.index({ tenantId: 1, previousSubmissionId: 1 });

const FormSubmissionModel = mongoose.model(
  "FormSubmissionModel",
  formSubmissionSchema,
);
module.exports = FormSubmissionModel;
