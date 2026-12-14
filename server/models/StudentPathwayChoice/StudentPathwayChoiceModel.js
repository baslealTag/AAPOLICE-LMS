const mongoose = require("mongoose");

const studentPathwayChoiceSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    windowId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PathwayChoiceWindowModel",
    },
    enrollmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentProgramEnrollmentModel",
    },
    currentPlacementId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentProgramPlacementModel",
    },
    // optionId identifies an embedded option in the published window.
    rankedPreferences: {
      type: [
        new mongoose.Schema(
          {
            rank: Number,
            optionId: mongoose.Schema.Types.ObjectId,
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    selectedOptionId: mongoose.Schema.Types.ObjectId, // Final selected option
    workflowInstanceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowInstanceModel",
    },
    status: {
      type: String,
      enum: ["draft", "pending", "approved", "rejected"],
      default: "draft",
    },
    submittedAt: Date,
    decisionAt: Date,
    assignedAt: Date,
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

studentPathwayChoiceSchema.index(
  { tenantId: 1, windowId: 1, enrollmentId: 1 },
  { unique: true },
);
studentPathwayChoiceSchema.index(
  { tenantId: 1, workflowInstanceId: 1 },
  {
    unique: true,
    partialFilterExpression: { workflowInstanceId: { $type: "objectId" } },
  },
);
studentPathwayChoiceSchema.index({
  tenantId: 1,
  windowId: 1,
  status: 1,
});
studentPathwayChoiceSchema.index({
  tenantId: 1,
  enrollmentId: 1,
  submittedAt: -1,
});

const StudentPathwayChoiceModel = mongoose.model(
  "StudentPathwayChoiceModel",
  studentPathwayChoiceSchema,
);
module.exports = StudentPathwayChoiceModel;
