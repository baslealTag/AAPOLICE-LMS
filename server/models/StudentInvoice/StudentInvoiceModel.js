const mongoose = require("mongoose");
const { multilingualOptional } = require("../../utils/Language/multilingual");
const { notNegative } = require("../../utils/notNegative");

// One bill to one student. Lines and amounts are fixed once issued; a wrong
// invoice is voided and replaced. Overdue is derived from dueAt, not a status.
const studentInvoiceSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    // System-generated. Unique only when assigned so drafts may omit it;
    // controllers reject blank values.
    invoiceNumber: { type: String, trim: true },
    // The person billed. Always set; it is the only owner while an applicant has
    // no Student record yet.
    personId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PersonModel",
      required: true,
    },
    // Empty until initial registration creates the Student.
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentModel",
    },
    enrollmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentProgramEnrollmentModel",
    },
    academicTermId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicTermModel",
    },
    // Empty = the student owes it. Set = this sponsor owes it, for this student;
    // splitFromInvoiceId is then the student's own invoice.
    sponsorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SponsorModel",
    },
    splitFromInvoiceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentInvoiceModel",
    },
    // Exact price list used.
    feeScheduleVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FeeScheduleVersionModel",
      required: true,
    },
    // Exact financial policy used. Empty when no policy took part.
    financialPolicyVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FinancialPolicyVersionModel",
    },
    // Record being billed.
    source: {
      type: new mongoose.Schema(
        {
          subjectType: {
            type: String,
            enum: [
              "AdmissionApplicationModel", // Application fee.
              "InitialStudentRegistrationModel",
              "StudentTermRegistrationModel",
              "DocumentIssuanceRequestModel",
              "GraduationApplicationModel",
              "HousingAllocationModel",
              "StudentServiceRequestModel",
              "StudentServiceCostModel", // A service charged by the month.
              "StudentInvoiceModel", // Late fee: the overdue invoice.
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
    // Built from the source and billing event, so a retry cannot bill twice.
    // The invoice that replaces a voided one needs a new key.
    idempotencyKey: { type: String, trim: true },
    currency: { type: String, trim: true, uppercase: true, default: "ETB" },
    // The charges on the bill, one entry per row. Example, 18 credits:
    //   Tuition:      quantity 18 x unitAmount 450.00 = amount 8100.00
    //   Registration: quantity  1 x unitAmount 200.00 = amount  200.00
    // The amounts add up to totals.subtotal (8300.00). Prices are copied from
    // the fee schedule, so an issued bill stays the same when prices change.
    // feeItemId is empty for a late fee, which comes from the schedule's lateFee
    // rule. Reductions go in discounts, not here.
    lines: {
      type: [
        new mongoose.Schema({
          // FeeScheduleVersion items._id; no ref. Required, except on a late-fee
          // invoice, whose source is the overdue invoice.
          feeItemId: {
            type: mongoose.Schema.Types.ObjectId,
            required: function () {
              const invoice = this.ownerDocument?.();
              return invoice?.source?.subjectType !== "StudentInvoiceModel";
            },
          },
          category: { type: String, trim: true, lowercase: true }, // Copied from the fee item.
          chargeBasis: { type: String, trim: true }, // Copied from the fee item.
          description: multilingualOptional,
          // Set for tuition charged per course or per credit.
          studentCourseRegistrationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "StudentCourseRegistrationModel",
          },
          quantity: { type: Number, default: 1 }, // Credits, months, copies.
          unitAmount: mongoose.Schema.Types.Decimal128,
          amount: mongoose.Schema.Types.Decimal128, // quantity x unitAmount
        }),
      ],
      default: [],
    },
    // Reductions of what is owed: scholarships, waivers, sponsor cover.
    discounts: {
      type: [
        new mongoose.Schema({
          type: {
            type: String,
            enum: [
              "scholarship",
              "waiver",
              "sponsorship",
              "other",
            ],
          },
          description: multilingualOptional,
          sponsorName: { type: String, trim: true },
          // The promise behind a sponsor's part.
          sponsorshipId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "StudentSponsorshipModel",
          },
          // min does not work on Decimal128, so notNegative checks it.
          amount: {
            type: mongoose.Schema.Types.Decimal128,
            validate: notNegative,
          },
          approvedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UserModel",
          },
          workflowInstanceId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "WorkflowInstanceModel",
          },
        }),
      ],
      default: [],
    },
    // System-calculated.
    totals: {
      type: new mongoose.Schema(
        {
          subtotal: { type: mongoose.Schema.Types.Decimal128, default: 0 }, // Sum of lines.
          discount: {
            type: mongoose.Schema.Types.Decimal128,
            default: 0,
            validate: notNegative,
          },
          total: { type: mongoose.Schema.Types.Decimal128, default: 0 }, // subtotal - discount
          paid: { type: mongoose.Schema.Types.Decimal128, default: 0 }, // Confirmed allocations only.
          balance: { type: mongoose.Schema.Types.Decimal128, default: 0 }, // total - paid
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    // Copied from the installment plan with real dates. Empty = one payment by dueAt.
    installments: {
      type: [
        new mongoose.Schema({
          sequence: Number,
          amount: mongoose.Schema.Types.Decimal128,
          dueAt: Date,
        }),
      ],
      default: [],
    },
    issuedAt: Date,
    issuedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    dueAt: Date, // Last date to pay the full balance.
    status: {
      type: String,
      enum: ["draft", "issued", "partially_paid", "paid", "voided"],
      default: "draft",
    },
    voidedAt: Date,
    voidedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    voidReason: multilingualOptional,
    // The voided invoice this one replaces.
    replacesInvoiceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentInvoiceModel",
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

studentInvoiceSchema.index(
  { tenantId: 1, invoiceNumber: 1 },
  {
    unique: true,
    partialFilterExpression: { invoiceNumber: { $type: "string" } },
  },
);
studentInvoiceSchema.index(
  { tenantId: 1, idempotencyKey: 1 },
  {
    unique: true,
    partialFilterExpression: { idempotencyKey: { $type: "string" } },
  },
);
studentInvoiceSchema.index({
  tenantId: 1,
  studentId: 1,
  status: 1,
  issuedAt: -1,
});
studentInvoiceSchema.index({ tenantId: 1, personId: 1, status: 1 });
studentInvoiceSchema.index({ tenantId: 1, sponsorId: 1, status: 1 });
studentInvoiceSchema.index({ tenantId: 1, splitFromInvoiceId: 1 });
studentInvoiceSchema.index({ tenantId: 1, academicTermId: 1, status: 1 });
// Overdue job.
studentInvoiceSchema.index({ tenantId: 1, status: 1, dueAt: 1 });
studentInvoiceSchema.index({
  tenantId: 1,
  "source.subjectType": 1,
  "source.subjectId": 1,
});
studentInvoiceSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const StudentInvoiceModel = mongoose.model(
  "StudentInvoiceModel",
  studentInvoiceSchema,
);
module.exports = StudentInvoiceModel;
