const mongoose = require("mongoose");
const { toCents } = require("../../utils/money");
const { notNegative } = require("../../utils/notNegative");

// What one service cost for one student in one period, split into the part the
// government funds and the part the student owes. Never edited after posting;
// a mistake is reversed and recorded again.
const requiredMoney = {
  type: mongoose.Schema.Types.Decimal128,
  required: true,
  validate: notNegative,
};

const studentServiceCostSchema = new mongoose.Schema(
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
    academicTermId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicTermModel",
    },
    category: { type: String, trim: true, lowercase: true, required: true }, // Fee category: tuition, meal, housing.
    // cash = paid to the student as an allowance.
    deliveryMode: { type: String, enum: ["in_kind", "cash"], default: "in_kind" },
    // Inclusive start, exclusive end.
    periodStart: Date,
    periodEnd: Date,
    // "meal:2027-03", or "term:<term id>:<fee item id>". Meals in kind and
    // meal cash share one key, so the index below refuses the second one.
    periodKey: { type: String, trim: true, required: true },
    quantity: { type: Number, default: 1 },
    unitAmount: requiredMoney,
    // fullCost = governmentFunded + studentObligation
    fullCost: requiredMoney,
    governmentFunded: requiredMoney,
    studentObligation: requiredMoney,
    currency: { type: String, trim: true, uppercase: true, default: "ETB" },
    // Exact rules and price used.
    treatment: {
      type: String,
      enum: ["pay_now", "cost_sharing", "government_funded"],
      required: true,
    },
    financialPolicyVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FinancialPolicyVersionModel",
      required: true,
    },
    feeScheduleVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FeeScheduleVersionModel",
      required: true,
    },
    feeItemId: mongoose.Schema.Types.ObjectId, // FeeScheduleVersion items._id; no ref.
    chargeBasis: { type: String, trim: true }, // Copied from the fee item.
    // cost_sharing only: the account that carries the obligation.
    costSharingAccountId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentCostSharingAccountModel",
    },
    // pay_now only: the invoice that carries the obligation.
    invoiceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentInvoiceModel",
    },
    // Record that proves the service.
    source: {
      type: new mongoose.Schema(
        {
          subjectType: {
            type: String,
            enum: [
              "StudentTermRegistrationModel",
              "HousingAllocationModel",
              "StudentServiceChoiceModel",
            ],
          },
          subjectId: {
            type: mongoose.Schema.Types.ObjectId,
            refPath: "source.subjectType",
          },
        },
        { _id: false },
      ),
    },
    // pending = a cash allowance not paid yet; it is no debt.
    status: {
      type: String,
      enum: ["pending", "posted", "cancelled", "reversed"],
      default: "posted",
    },
    postedAt: Date,
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    reversedAt: Date,
    reversedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    reversalReason: { type: String, trim: true },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

studentServiceCostSchema.pre("validate", function () {
  const parts = [this.fullCost, this.governmentFunded, this.studentObligation];
  if (parts.some((value) => value == null)) return;
  const [full, funded, owed] = parts.map(toCents);
  if (full !== funded + owed) {
    this.invalidate(
      "fullCost",
      "fullCost must equal governmentFunded plus studentObligation",
    );
  }
});

// One live cost per student, service and period.
studentServiceCostSchema.index(
  { tenantId: 1, enrollmentId: 1, periodKey: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ["pending", "posted"] } },
  },
);
studentServiceCostSchema.index({
  tenantId: 1,
  studentId: 1,
  category: 1,
  periodStart: 1,
});
studentServiceCostSchema.index({
  tenantId: 1,
  costSharingAccountId: 1,
  status: 1,
});
studentServiceCostSchema.index({
  tenantId: 1,
  "source.subjectType": 1,
  "source.subjectId": 1,
});

const StudentServiceCostModel = mongoose.model("StudentServiceCostModel", studentServiceCostSchema);
module.exports = StudentServiceCostModel;
