const mongoose = require("mongoose");

// One student's request to move to another fee program, such as from cost
// sharing to normal payment. The rules are the organization's and stay in
// FinancialPolicyVersion.changeRules. The approved requests of an enrollment
// are also its history: the last one that has started is in force.
const financialPolicyChangeRequestSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentModel",
      required: true,
    },
    enrollmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentProgramEnrollmentModel",
      required: true,
    },
    // FinancialPolicyVersion family codes.
    fromPolicyCode: { type: String, trim: true, lowercase: true },
    toPolicyCode: { type: String, trim: true, lowercase: true, required: true },
    // First term under the new policy; effectiveFrom is its first day.
    academicTermId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicTermModel",
      required: true,
    },
    effectiveFrom: { type: Date, required: true },
    reason: { type: String, trim: true, required: true },
    // yes = outside changeRules, so it needs a higher approver. brokenRules
    // says which rules. Both are given by the system.
    exception: { type: String, enum: ["yes", "no"], default: "no" },
    brokenRules: {
      type: [
        {
          type: String,
          enum: [
            "change_not_allowed",
            "target_not_allowed",
            "only_at_new_year",
            "too_late",
            "different_open_debt",
          ],
        },
      ],
      default: [],
    },
    // Before approval: filled only when the student asks for something other
    // than the policy's rule. On approval the policy's rule is copied here, so
    // a later version cannot change the deal.
    openDebt: { type: String, enum: ["keep_as_debt", "pay_first"] },
    status: {
      type: String,
      enum: ["submitted", "approved", "rejected", "cancelled"],
      default: "submitted",
    },
    requestedAt: { type: Date, default: Date.now },
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    decidedAt: Date,
    decidedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    decisionNote: { type: String, trim: true },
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

// One open request at a time, and one approved change for each term.
financialPolicyChangeRequestSchema.index(
  { tenantId: 1, enrollmentId: 1 },
  { unique: true, partialFilterExpression: { status: "submitted" } },
);
financialPolicyChangeRequestSchema.index(
  { tenantId: 1, enrollmentId: 1, academicTermId: 1 },
  { unique: true, partialFilterExpression: { status: "approved" } },
);
// Finding the policy in force, and the requests waiting for a decision.
financialPolicyChangeRequestSchema.index({
  tenantId: 1,
  enrollmentId: 1,
  status: 1,
  effectiveFrom: -1,
});
financialPolicyChangeRequestSchema.index({
  tenantId: 1,
  status: 1,
  createdAt: 1,
});

financialPolicyChangeRequestSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const FinancialPolicyChangeRequestModel = mongoose.model(
  "FinancialPolicyChangeRequestModel",
  financialPolicyChangeRequestSchema,
);
module.exports = FinancialPolicyChangeRequestModel;
