const mongoose = require("mongoose");
const { multilingualOptional } = require("../../utils/Language/multilingual");

// A restriction that blocks named services for one student until it is
// released. There is no expired status: a hold past effectiveUntil is inactive.
const studentHoldSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentModel",
    },
    // Empty = the hold covers all of the student's programs.
    enrollmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentProgramEnrollmentModel",
    },
    holdType: {
      type: String,
      enum: [
        "financial",
        "academic",
        "disciplinary",
        "library",
        "housing",
        "document",
        "administrative",
        "other",
      ],
    },
    reason: multilingualOptional, // Shown to the student.
    internalNote: { type: String, trim: true, select: false }, // Staff only.
    // Services refused while the hold is active.
    blockedServices: {
      type: [
        {
          type: String,
          enum: [
            "term_registration",
            "course_selection",
            "add_drop",
            "grade_viewing",
            "document_issuance",
            "graduation",
            "housing",
          ],
        },
      ],
      default: [],
    },
    // Record that caused the hold, such as an unpaid invoice.
    // Empty for a hold placed by hand.
    source: {
      type: new mongoose.Schema(
        {
          subjectType: {
            type: String,
            enum: [
              "StudentInvoiceModel",
              "StudentAcademicStandingModel",
              "DisciplinaryCaseModel",
              "HousingAllocationModel",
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
    // Unit that placed the hold and may release it.
    responsibleUnitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
    },
    placedAt: Date,
    placedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    // Inclusive start and exclusive end. No end = until released.
    effectiveFrom: Date,
    effectiveUntil: Date,
    // Temporary permission for some blocked services; the hold itself stays.
    waivers: {
      type: [
        new mongoose.Schema({
          services: {
            type: [
              {
                type: String,
                enum: [
                  "term_registration",
                  "course_selection",
                  "add_drop",
                  "grade_viewing",
                  "document_issuance",
                  "graduation",
                  "housing",
                ],
              },
            ],
            default: [],
          },
          validFrom: Date,
          validUntil: Date,
          reason: multilingualOptional,
          grantedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UserModel",
          },
          grantedAt: Date,
        }),
      ],
      default: [],
    },
    // Also filled when the hold is cancelled.
    release: {
      type: new mongoose.Schema(
        {
          releasedAt: Date,
          releasedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UserModel",
          },
          note: multilingualOptional,
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    // cancelled = placed by mistake; released = the cause was settled.
    status: {
      type: String,
      enum: ["active", "released", "cancelled"],
      default: "active",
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

studentHoldSchema.index({ tenantId: 1, studentId: 1, status: 1 });
studentHoldSchema.index({ tenantId: 1, enrollmentId: 1, status: 1 });
studentHoldSchema.index({
  tenantId: 1,
  responsibleUnitId: 1,
  holdType: 1,
  status: 1,
});
// A retried job cannot place the same automatic hold twice.
studentHoldSchema.index(
  {
    tenantId: 1,
    "source.subjectType": 1,
    "source.subjectId": 1,
    holdType: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      status: "active",
      "source.subjectId": { $type: "objectId" },
    },
  },
);
studentHoldSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const StudentHoldModel = mongoose.model("StudentHoldModel", studentHoldSchema);
module.exports = StudentHoldModel;
