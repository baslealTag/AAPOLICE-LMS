const mongoose = require("mongoose");
const { multilingualOptional } = require("../../utils/Language/multilingual");

// A general request to a student-service office, such as a new ID card, leave
// of absence or a dormitory repair. Requests that have their own model
// (documents, housing places, grade changes, add/drop) do not belong here.
const studentServiceRequestSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    // System-generated. Unique only when assigned so drafts may omit it;
    // controllers reject blank values.
    requestNumber: { type: String, trim: true },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentModel",
    },
    enrollmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentProgramEnrollmentModel",
    },
    serviceType: {
      type: String,
      enum: [
        "id_card",
        "leave_of_absence",
        "withdrawal",
        "readmission",
        "counselling",
        "disability_support",
        "health",
        "housing_maintenance",
        "complaint",
        "other",
      ],
    },
    subject: { type: String, trim: true },
    description: { type: String, trim: true },
    // Private upload paths.
    attachmentPaths: {
      type: [{ type: String, trim: true }],
      default: [],
    },
    priority: {
      type: String,
      enum: ["low", "normal", "high", "urgent"],
      default: "normal",
    },
    // restricted = only the assigned staff and the student may read it.
    confidentiality: {
      type: String,
      enum: ["standard", "restricted"],
      default: "standard",
    },
    // Requested dates, for services such as leave of absence.
    requestedFrom: Date,
    requestedUntil: Date,
    // Dates allowed by the approver; they may be shorter than requested.
    approvedFrom: Date,
    approvedUntil: Date,
    // Record the request is about, such as the allocation needing a repair.
    related: {
      type: new mongoose.Schema(
        {
          subjectType: {
            type: String,
            enum: [
              "HousingAllocationModel",
              "StudentTermRegistrationModel",
              "CourseOfferingModel",
              "StudentInvoiceModel",
            ],
          },
          subjectId: {
            type: mongoose.Schema.Types.ObjectId,
            refPath: "related.subjectType",
          },
        },
        { _id: false },
      ),
    },
    // Office handling the request, then the staff member who takes it.
    handlingUnitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
    },
    assignedPositionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserPositionModel",
    },
    assignedAt: Date,
    dueAt: Date, // Service target date.
    // Conversation and progress, oldest first.
    messages: {
      type: [
        new mongoose.Schema({
          text: { type: String, trim: true },
          attachmentPaths: {
            type: [{ type: String, trim: true }],
            default: [],
          },
          // staff = internal note the student must not see.
          visibility: {
            type: String,
            enum: ["student", "staff"],
            default: "student",
          },
          sentBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UserModel",
          },
          sentAt: Date,
        }),
      ],
      default: [],
    },
    formSubmissionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FormSubmissionModel",
    },
    // Only for services that need approval, such as leave or withdrawal.
    workflowDefinitionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowDefinitionModel",
    },
    workflowInstanceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowInstanceModel",
    },
    resolution: {
      type: new mongoose.Schema(
        {
          outcome: {
            type: String,
            enum: ["completed", "partly_completed", "not_possible"],
          },
          note: multilingualOptional,
          resolvedAt: Date,
          resolvedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UserModel",
          },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    status: {
      type: String,
      enum: [
        "draft",
        "submitted",
        "in_progress",
        "waiting_for_student",
        "resolved",
        "rejected",
        "cancelled",
      ],
      default: "draft",
    },
    submittedAt: Date,
    closedAt: Date,
    // A follow-up to an earlier closed request.
    previousRequestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentServiceRequestModel",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

studentServiceRequestSchema.index(
  { tenantId: 1, requestNumber: 1 },
  {
    unique: true,
    partialFilterExpression: { requestNumber: { $type: "string" } },
  },
);
studentServiceRequestSchema.index({
  tenantId: 1,
  studentId: 1,
  status: 1,
  submittedAt: -1,
});
// Office inbox.
studentServiceRequestSchema.index({
  tenantId: 1,
  handlingUnitId: 1,
  status: 1,
  dueAt: 1,
});
studentServiceRequestSchema.index({
  tenantId: 1,
  assignedPositionId: 1,
  status: 1,
});
studentServiceRequestSchema.index({ tenantId: 1, serviceType: 1, status: 1 });
studentServiceRequestSchema.index({
  tenantId: 1,
  "related.subjectType": 1,
  "related.subjectId": 1,
});
studentServiceRequestSchema.index(
  { tenantId: 1, workflowInstanceId: 1 },
  {
    unique: true,
    partialFilterExpression: { workflowInstanceId: { $type: "objectId" } },
  },
);

const StudentServiceRequestModel = mongoose.model(
  "StudentServiceRequestModel",
  studentServiceRequestSchema,
);
module.exports = StudentServiceRequestModel;
