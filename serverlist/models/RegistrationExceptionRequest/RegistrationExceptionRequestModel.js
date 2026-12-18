const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");

// A bounded late opportunity for one named person in one campaign window.
// There is no expired status: usability is derived from the approved dates.
const registrationExceptionRequestSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    // System-generated. Unique only when assigned so drafts may omit it;
    // controllers reject blank values.
    requestNumber: {
      type: String,
      trim: true,
    },
    // Must match the purpose of the campaign window being missed.
    exceptionType: {
      type: String,
      enum: ["application", "initial_registration", "term_registration"],
    },
    campaignId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RegistrationCampaignModel",
    },
    campaignWindowId: mongoose.Schema.Types.ObjectId, // Embedded missed window.
    personId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PersonModel",
    },
    // Required by controllers for initial_registration.
    admissionApplicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AdmissionApplicationModel",
    },
    // Required by controllers for term_registration; one program only.
    targetEnrollmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentProgramEnrollmentModel",
    },
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    onBehalfOf: { type: String, enum: ["yes", "no"], default: "no" },
    reason: multilingualRequired,
    // Private upload paths.
    attachmentEvidence: {
      type: [{ type: String, trim: true }],
      default: [],
    },
    requestedOpensAt: Date,
    requestedClosesAt: Date,
    // Set only by the approval service. Inclusive opening, exclusive closing.
    approvedOpensAt: Date,
    approvedClosesAt: Date,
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
      enum: ["draft", "pending", "approved", "rejected", "cancelled"],
      default: "draft",
    },
    // The record this exception was used to open. One exception opens one submission.
    usage: {
      type: new mongoose.Schema(
        {
          usedAt: Date,
          // Model name of the record opened; refPath makes subjectId populatable.
          subjectType: {
            type: String,
            enum: [
              "AdmissionApplicationModel",
              "InitialStudentRegistrationModel",
              "StudentTermRegistrationModel",
            ],
          },
          subjectId: {
            type: mongoose.Schema.Types.ObjectId,
            refPath: "usage.subjectType",
          },
        },
        { _id: false },
      ),
    },
    cancelledAt: Date,
    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    cancellationReason: multilingualOptional,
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

// System-generated numbers are unique once a String is assigned; controllers
// must reject blank values because a partial index cannot check content.
registrationExceptionRequestSchema.index(
  { tenantId: 1, requestNumber: 1 },
  {
    unique: true,
    partialFilterExpression: {
      requestNumber: { $type: "string" },
    },
  },
);
registrationExceptionRequestSchema.index({
  tenantId: 1,
  personId: 1,
  campaignId: 1,
  campaignWindowId: 1,
  status: 1,
});
registrationExceptionRequestSchema.index({
  tenantId: 1,
  campaignId: 1,
  campaignWindowId: 1,
  status: 1,
  approvedClosesAt: 1,
});
registrationExceptionRequestSchema.index({
  tenantId: 1,
  targetEnrollmentId: 1,
  status: 1,
});
registrationExceptionRequestSchema.index({
  tenantId: 1,
  admissionApplicationId: 1,
});
registrationExceptionRequestSchema.index(
  { tenantId: 1, workflowInstanceId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      workflowInstanceId: { $type: "objectId" },
    },
  },
);
registrationExceptionRequestSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const RegistrationExceptionRequestModel = mongoose.model(
  "RegistrationExceptionRequestModel",
  registrationExceptionRequestSchema,
);
module.exports = RegistrationExceptionRequestModel;
