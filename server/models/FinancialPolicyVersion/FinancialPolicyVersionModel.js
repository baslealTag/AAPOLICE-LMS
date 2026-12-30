const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");
const { notNegative } = require("../../utils/notNegative");

// A tenant's money rules: how each cost is treated, when a debt stops a
// registration, and which certificate a graduate with a debt receives. Prices
// stay in FeeScheduleVersion. A published version is never edited.
const yesNo = ["yes", "no"];
const percent = { type: Number, min: 0, max: 100 };
const debtRule = {
  type: String,
  enum: ["block", "temporary_certificate", "ignore"],
  default: "block",
};
const scope = (ref) => ({
  type: [{ type: mongoose.Schema.Types.ObjectId, ref }],
  default: [],
});

const financialPolicyVersionSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    // Stable family code; each revision has its own document ID and version.
    code: { type: String, trim: true, lowercase: true, required: true },
    version: { type: Number, default: 1 },
    name: multilingualRequired,
    description: multilingualOptional,
    // Empty scope arrays mean unrestricted in the authorized tenant context.
    academicYearIds: scope("AcademicYearModel"),
    programIds: scope("ProgramModel"),
    academicLevelIds: scope("AcademicLevelModel"),
    studyModeIds: scope("StudyModeModel"),
    cohortIds: scope("CohortModel"),
    campusIds: scope("OrganizationUnitModel"),
    // automatic = may be found by scope. assigned_only = used only by an
    // enrollment whose financialPolicyCode names this family.
    assignmentMode: {
      type: String,
      enum: ["automatic", "assigned_only"],
      default: "automatic",
    },
    // Price list family to use. Empty = found by the price list's own scope.
    feeScheduleCode: { type: String, trim: true, lowercase: true },
    // How each fee category is treated. A category without a rule is pay_now
    // at 100 percent, so nothing becomes free or a debt by accident.
    chargeRules: {
      type: [
        new mongoose.Schema(
          {
            category: {
              type: String,
              enum: [
                "tuition",
                "registration",
                "laboratory",
                "examination",
                "housing",
                "meal",
                "document",
                "graduation",
                "penalty",
                "deposit",
                "other",
              ],
              required: true,
            },
            // pay_now = invoice; cost_sharing = the student's part is a debt
            // repaid later; government_funded = tracked, never owed.
            treatment: {
              type: String,
              enum: ["pay_now", "cost_sharing", "government_funded"],
              required: true,
            },
            // The student's part. The rest is recorded as government funded.
            studentSharePercent: { ...percent, default: 100 },
            // Optional: a smaller share for a small credit load. The band with
            // the highest minimumCredits reached applies.
            loadBands: {
              type: [
                new mongoose.Schema(
                  {
                    minimumCredits: { type: Number, required: true, min: 0 },
                    percentOfShare: { ...percent, required: true },
                  },
                  { _id: false },
                ),
              ],
              default: [],
            },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    serviceRules: {
      type: new mongoose.Schema(
        {
          // May a student be nonCafe: a monthly cash allowance instead of meals?
          mealAllowance: { type: String, enum: yesNo, default: "no" },
          // Does that cash also count toward the student's debt? No default:
          // it must be decided before publishing when mealAllowance is yes.
          mealAllowanceRecoverable: { type: String, enum: yesNo },
          // Used when the student has made no choice.
          defaultMealChoice: {
            type: String,
            enum: ["in_kind", "not_used"],
            default: "in_kind",
          },
          // First and last month of a term: full price, or by days in term.
          partialMonth: {
            type: String,
            enum: ["full_month", "daily"],
            default: "daily",
          },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    registrationRules: {
      type: new mongoose.Schema(
        {
          // approved_agreement = only a student with an approved cost-sharing
          // agreement may register under this policy.
          sponsorship: {
            type: String,
            enum: ["not_required", "approved_agreement"],
            default: "not_required",
          },
          // previous_terms = any unpaid balance of an earlier term blocks, even
          // before its due date. overdue_only = only amounts past their date.
          priorBalance: {
            type: String,
            enum: ["ignore", "overdue_only", "previous_terms"],
            default: "previous_terms",
          },
          // A prior balance at or below this amount does not block.
          toleratedBalance: {
            type: mongoose.Schema.Types.Decimal128,
            default: 0,
            validate: notNegative,
          },
          // What must be paid of the new term before it is confirmed.
          currentTermPayment: {
            type: String,
            enum: [
              "not_required",
              "minimum_percent",
              "first_installment",
              "full",
            ],
            default: "not_required",
          },
          currentTermMinimumPercent: percent, // minimum_percent only
          // Used when the price list has no installment plan.
          paymentDueDays: { type: Number, min: 0, default: 30 },
          // May authorized staff confirm a blocked student, with a reason?
          waiverAllowed: { type: String, enum: yesNo, default: "no" },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    // Which unpaid invoices count against a student, for registration and for
    // certificates.
    debtRules: {
      type: new mongoose.Schema(
        {
          // enrollment = only invoices of the same program enrollment; student
          // = also those of the student's other programs here.
          scope: {
            type: String,
            enum: ["student", "enrollment"],
            default: "student",
          },
          // Does an invoice the sponsor has not paid count against the student?
          sponsorInvoices: {
            type: String,
            enum: ["ignore", "count"],
            default: "ignore",
          },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    repaymentRules: {
      type: new mongoose.Schema(
        {
          // yes = an unpaid cost-sharing balance blocks the next registration.
          requiredDuringStudy: { type: String, enum: yesNo, default: "no" },
          // Months between leaving study and the date repayment is due.
          graceMonths: { type: Number, min: 0, default: 0 },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    // block = no certificate; temporary_certificate = only a temporary one;
    // ignore = the debt does not matter.
    certificateRules: {
      type: new mongoose.Schema(
        {
          payableDebt: debtRule,
          costSharingDebt: debtRule,
          // requires_settlement = no official transcript while a debt that is
          // not "ignore" above is open. A student copy is always allowed.
          officialTranscript: {
            type: String,
            enum: ["allow", "requires_settlement"],
            default: "allow",
          },
          // Empty = the temporary certificate does not expire.
          temporaryValidityMonths: { type: Number, min: 1 },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    // How a student under this policy may move to another one. A change never
    // starts inside a term. The requests are FinancialPolicyChangeRequest.
    changeRules: {
      type: new mongoose.Schema(
        {
          allowedAt: {
            type: String,
            enum: ["not_allowed", "new_term", "new_year"],
            default: "new_term",
          },
          // Policy families the student may move to. Empty = any that fits.
          allowedPolicyCodes: {
            type: [{ type: String, trim: true, lowercase: true }],
            default: [],
          },
          // Ask at least this many days before the term starts. Empty = no
          // last day; the term must only be uncharged.
          requestDaysBefore: { type: Number, min: 0 },
          // standard = staff who manage cost sharing approve; senior = only
          // staff with approve_senior_policy_changes.
          approval: {
            type: String,
            enum: ["standard", "senior"],
            default: "standard",
          },
          // May a student ask for something outside these rules? Such a
          // request always needs the senior approval.
          exceptionAllowed: { type: String, enum: yesNo, default: "no" },
          // The cost-sharing debt of a student who leaves for normal payment.
          // keep_as_debt = repaid after study. pay_first = the new program's
          // terms cannot be confirmed while any of it is open.
          openDebt: {
            type: String,
            enum: ["keep_as_debt", "pay_first"],
            default: "keep_as_debt",
          },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    // Regulation or senate decision behind the rules; needed to publish.
    legalBasis: { type: String, trim: true },
    validFrom: Date,
    validUntil: Date, // Exclusive.
    previousVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FinancialPolicyVersionModel",
    },
    status: {
      type: String,
      enum: ["draft", "published", "retired"],
      default: "draft",
    },
    publishedAt: Date,
    publishedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    retiredAt: Date,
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

financialPolicyVersionSchema.index(
  { tenantId: 1, code: 1, version: 1 },
  { unique: true },
);
financialPolicyVersionSchema.index({ tenantId: 1, status: 1, validFrom: -1 });

financialPolicyVersionSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const FinancialPolicyVersionModel = mongoose.model(
  "FinancialPolicyVersionModel",
  financialPolicyVersionSchema,
);
module.exports = FinancialPolicyVersionModel;
