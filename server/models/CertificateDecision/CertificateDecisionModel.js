const mongoose = require("mongoose");
const { appendOnly } = require("../../utils/appendOnly");

// One answer to "may this graduate receive this certificate?", refusals
// included. Append-only: a later answer is a new record.
const certificateDecisionSchema = new mongoose.Schema(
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
    graduationApplicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "GraduationApplicationModel",
      required: true,
    },
    certificateType: {
      type: String,
      enum: ["temporary_certificate", "degree_certificate"],
      required: true,
    },
    // Empty when refused because no policy applies.
    financialPolicyVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FinancialPolicyVersionModel",
    },
    academicEligibility: {
      type: String,
      enum: ["eligible", "not_eligible"],
      required: true,
    },
    // Balances at the moment of the decision.
    payableBalance: {
      type: mongoose.Schema.Types.Decimal128,
      required: true,
    },
    costSharingBalance: {
      type: mongoose.Schema.Types.Decimal128,
      required: true,
    },
    outcome: { type: String, enum: ["approved", "refused"], required: true },
    reasons: { type: [{ type: String, trim: true }], default: [] }, // Codes: cost_sharing_unsettled
    issuedDocumentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "IssuedDocumentModel",
    },
    decidedAt: { type: Date, default: Date.now },
    decidedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
      required: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

certificateDecisionSchema.index({
  tenantId: 1,
  graduationApplicationId: 1,
  decidedAt: -1,
});
certificateDecisionSchema.index({ tenantId: 1, studentId: 1, decidedAt: -1 });
appendOnly(certificateDecisionSchema, "A certificate decision");

const CertificateDecisionModel = mongoose.model("CertificateDecisionModel", certificateDecisionSchema);
module.exports = CertificateDecisionModel;
