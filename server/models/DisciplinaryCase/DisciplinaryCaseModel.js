const mongoose = require("mongoose");
const {
  multilingualOptional,
  multilingualRequired,
} = require("../../utils/Language/multilingual");

const outcomes = [
  "no_violation",
  "warning",
  "community_service",
  "suspended",
  "expelled",
];

function forSuspension() {
  return this.outcome === "suspended";
}

function forCommunityService() {
  return this.outcome === "community_service";
}

// Work the student must do, as ordered. What was done is kept in
// communityServiceProgress, so an appeal never mixes the two.
const communityServiceSchema = new mongoose.Schema(
  {
    task: multilingualRequired, // Shown to the student.
    hours: { type: Number, min: 1, required: true },
    dueAt: { type: Date, required: true }, // Last day to finish.
    // Office where the student works and that confirms the hours.
    supervisingUnitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
    },
  },
  { _id: false },
);

// One accusation of misconduct against one student, from the report to the
// final decision. It is separate from StudentAcademicStanding, which is about
// grades. A suspension says how long the student stays out; the term of return
// is chosen later, in ReadmissionRequest.
const disciplinaryCaseSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    // System-generated; controllers reject blank values.
    caseNumber: { type: String, trim: true },
    // The case is about the person, so it covers all their programs.
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentModel",
      required: true,
    },
    category: {
      type: String,
      enum: [
        "cheating",
        "violence",
        "harassment",
        "theft",
        "property_damage",
        "substance_abuse",
        "forgery",
        "community_service_not_done",
        "other",
      ],
      required: true,
    },
    // The case whose community service was not done.
    previousCaseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DisciplinaryCaseModel",
      required() {
        return this.category === "community_service_not_done";
      },
    },
    description: multilingualOptional, // The accusation, shown to the student.
    internalNote: { type: String, trim: true, select: false }, // Staff only.
    occurredAt: Date,
    reportedAt: Date,
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    // Private upload paths.
    attachmentEvidence: {
      type: [{ type: String, trim: true }],
      default: [],
    },
    // Office or college whose committee hears the case.
    handlingUnitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
    },
    // The student must be heard before a decision.
    hearing: {
      type: new mongoose.Schema(
        {
          heldAt: Date,
          studentStatement: multilingualOptional,
          minutesPath: { type: String, trim: true }, // Private upload path.
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    workflowDefinitionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowDefinitionModel",
    },
    workflowInstanceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowInstanceModel",
    },
    // The decision in force. An appeal that changes it writes the new one here
    // and keeps the old one in appeal.previousDecision.
    decision: {
      type: new mongoose.Schema(
        {
          // community_service = keeps studying and does the work.
          // suspended = may come back; expelled = may not.
          outcome: { type: String, enum: outcomes },
          // The next three are for suspended only.
          // Regular terms the student must stay out.
          minimumTermsOut: { type: Number, min: 1, required: forSuspension },
          // Latest regular term that had begun at the decision. It always
          // exists, unlike the terms still to come.
          termId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "AcademicTermModel",
            required: forSuspension,
          },
          // yes = that term is the first one out. no = counting starts with
          // the next one.
          termCounts: {
            type: String,
            enum: ["yes", "no"],
            required: forSuspension,
          },
          // Needed for community_service. May also be added to warning or
          // suspended.
          communityService: {
            type: communityServiceSchema,
            required: forCommunityService,
          },
          decidedAt: Date,
          decidedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UserModel",
          },
          note: multilingualOptional, // Shown to the student.
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    appeal: {
      type: new mongoose.Schema(
        {
          deadlineAt: Date, // Last day to appeal.
          submittedAt: Date,
          reason: multilingualOptional,
          // upheld = the decision stays. changed = decision was replaced.
          outcome: { type: String, enum: ["upheld", "changed"] },
          decidedAt: Date,
          decidedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UserModel",
          },
          note: multilingualOptional,
          // changed only: copy of the decision that was replaced.
          previousDecision: {
            type: new mongoose.Schema(
              {
                outcome: { type: String, enum: outcomes },
                minimumTermsOut: Number,
                termId: {
                  type: mongoose.Schema.Types.ObjectId,
                  ref: "AcademicTermModel",
                },
                termCounts: { type: String, enum: ["yes", "no"] },
                communityService: communityServiceSchema,
                decidedAt: Date,
                decidedBy: {
                  type: mongoose.Schema.Types.ObjectId,
                  ref: "UserModel",
                },
                note: multilingualOptional,
              },
              { _id: false },
            ),
          },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    // Work done so far. Created when the decision orders community service.
    communityServiceProgress: {
      type: new mongoose.Schema(
        {
          // not_done = the last day passed. cancelled = an appeal removed it.
          status: {
            type: String,
            enum: ["pending", "completed", "not_done", "cancelled"],
            default: "pending",
          },
          hoursDone: { type: Number, min: 0, default: 0 },
          confirmedAt: Date,
          confirmedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UserModel",
          },
          note: multilingualOptional,
        },
        { _id: false },
      ),
    },
    // closed = final: no appeal came in time, or the appeal was decided.
    // Community service may still be going on.
    // cancelled = reported by mistake or taken back before a decision.
    status: {
      type: String,
      enum: [
        "reported",
        "under_review",
        "decided",
        "appealed",
        "closed",
        "cancelled",
      ],
      default: "reported",
    },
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

disciplinaryCaseSchema.index(
  { tenantId: 1, caseNumber: 1 },
  {
    unique: true,
    partialFilterExpression: { caseNumber: { $type: "string" } },
  },
);
disciplinaryCaseSchema.index({ tenantId: 1, studentId: 1, status: 1 });
disciplinaryCaseSchema.index({ tenantId: 1, handlingUnitId: 1, status: 1 });
// Work that is waiting or late.
disciplinaryCaseSchema.index({
  tenantId: 1,
  "communityServiceProgress.status": 1,
  "decision.communityService.dueAt": 1,
});
disciplinaryCaseSchema.index(
  { tenantId: 1, workflowInstanceId: 1 },
  {
    unique: true,
    partialFilterExpression: { workflowInstanceId: { $type: "objectId" } },
  },
);
disciplinaryCaseSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const DisciplinaryCaseModel = mongoose.model(
  "DisciplinaryCaseModel",
  disciplinaryCaseSchema,
);
module.exports = DisciplinaryCaseModel;
