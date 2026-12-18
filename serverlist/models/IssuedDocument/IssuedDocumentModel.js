const mongoose = require("mongoose");
const { multilingual } = require("../../utils/Language/multilingual");

const issuedDocumentSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    documentNumber: {
      type: String,
      trim: true,
    },
    letterHeaderFooterVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LetterHeaderFooterVersionModel",
    },
    documentType: { type: String, trim: true, lowercase: true },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentModel",
    },
    programEnrollmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentProgramEnrollmentModel",
    },
    generatedAssetId: {
      type: String,
      trim: true,
    }, // Generated document media upload path.
    documentHash: {
      type: String,
      trim: true,
    }, // SHA-256 hash of the currently stored generated PDF.
    contentFingerprint: {
      type: String,
      trim: true,
    }, // SHA-256 of normalized authenticated content and applicable version IDs.
    verificationId: {
      type: String,
      trim: true,
    }, // Public, opaque lookup ID included in the verification URL.
    verificationTokenHash: {
      type: String,
      trim: true,
      select: false,
    }, // Bcrypt hash of the private verification token; never place this hash in the QR.
    verificationTokenEncrypted: {
      type: String,
      trim: true,
      select: false,
    }, // Encrypted token retained to reproduce the same QR on an unchanged reprint.
    verificationTokenKeyVersion: { type: String, trim: true },
    status: {
      type: String,
      enum: ["current", "superseded", "revoked"],
      default: "current",
    },
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    issuedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    issuedAt: {
      type: Date,
      default: Date.now,
    },
    replacesId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "IssuedDocumentModel",
    },
    recordSnapshot: {
      type: mongoose.Schema.Types.Mixed,
    },
    // Registration slips (documentType "registration_slip").
    termRegistrationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentTermRegistrationModel",
    },
    academicTermId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicTermModel",
    },
    // Typed snapshot of the finalized enrolled courses; recordSnapshot stays
    // for other document types.
    registrationSlip: {
      type: new mongoose.Schema(
        {
          finalizedAt: Date,
          totalCredits: Number,
          courses: {
            type: [
              new mongoose.Schema(
                {
                  studentCourseRegistrationId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "StudentCourseRegistrationModel",
                  },
                  courseCode: { type: String, trim: true },
                  courseName: multilingual,
                  credits: Number,
                  sectionLabel: { type: String, trim: true },
                },
                { _id: false },
              ),
            ],
            default: [],
          },
        },
        { _id: false },
      ),
      default: undefined,
    },
    signatories: {
      type: [
        new mongoose.Schema(
          {
            personId: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "PersonModel",
            },
            signature: {
              type: String,
              trim: true,
            }, // Base64 signature snapshot copied from Person.signature at issuance.
            name: multilingual,
            officialTitle: multilingual,
            signatureHash: {
              type: String,
              trim: true,
            },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    // Stamps placed on this document, copied at issuance like signatories,
    // so a later stamp change or deactivation does not alter an issued document.
    stamps: {
      type: [
        new mongoose.Schema(
          {
            stampId: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "StampModel",
            },
            stampType: {
              type: String,
              enum: ["letter", "attachment", "other"],
            },
            stamp: {
              type: String,
              trim: true,
            }, // Stamp image snapshot copied from Stamp.stamp at issuance.
            stampHash: {
              type: String,
              trim: true,
            },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

issuedDocumentSchema.index(
  {
    tenantId: 1,
    documentNumber: 1,
  },
  {
    unique: true,
  },
);

issuedDocumentSchema.index(
  {
    verificationId: 1,
  },
  {
    unique: true,
    partialFilterExpression: { verificationId: { $type: "string" } },
  },
);

issuedDocumentSchema.index({
  tenantId: 1,
  studentId: 1,
  documentType: 1,
  programEnrollmentId: 1,
  status: 1,
  issuedAt: -1,
});
issuedDocumentSchema.index({ tenantId: 1, replacesId: 1 });
// One current slip per term registration; add/drop supersedes it via replacesId.
issuedDocumentSchema.index(
  { tenantId: 1, termRegistrationId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      termRegistrationId: { $type: "objectId" },
      documentType: "registration_slip",
      status: "current",
    },
  },
);
issuedDocumentSchema.index({
  tenantId: 1,
  academicTermId: 1,
  documentType: 1,
  status: 1,
});

const IssuedDocumentModel = mongoose.model(
  "IssuedDocumentModel",
  issuedDocumentSchema,
);
module.exports = IssuedDocumentModel;
