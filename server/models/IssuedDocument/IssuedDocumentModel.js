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
    // student_copy is for the student's own use and must be shown as such when
    // the document is verified.
    copyType: {
      type: String,
      enum: ["official", "student_copy"],
      default: "official",
    },
    // The person the document is about. It is the only owner of an applicant's
    // fee receipt, because no Student exists yet.
    personId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PersonModel",
    },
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
    // Transcripts (documentType "semester_transcript", "cumulative_transcript").
    // Body layout used; the letterhead stays in letterHeaderFooterVersionId.
    transcriptFormatVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TranscriptFormatVersionModel",
    },
    // Request this document answers; empty for automatic slips.
    issuanceRequestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DocumentIssuanceRequestModel",
    },
    // Newest completed PDF. generatedAssetId and documentHash are copied from it.
    currentRenderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "IssuedDocumentRenderModel",
    },
    // Typed snapshot of the academic record as printed. A later grade change
    // issues a new document and never edits this one.
    transcript: {
      type: new mongoose.Schema(
        {
          programName: multilingual,
          academicLevelName: multilingual,
          admissionDate: Date,
          completionDate: Date,
          // Policy and scale versions the printed grades and GPA came from.
          academicPolicyVersionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "AcademicPolicyVersionModel",
          },
          gradingScaleVersionIds: {
            type: [
              {
                type: mongoose.Schema.Types.ObjectId,
                ref: "GradingScaleVersionModel",
              },
            ],
            default: [],
          },
          // Printed in sequence order.
          terms: {
            type: [
              new mongoose.Schema(
                {
                  sequence: Number,
                  academicTermId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "AcademicTermModel",
                  },
                  termName: multilingual,
                  academicStandingId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "StudentAcademicStandingModel",
                  },
                  standing: { type: String, trim: true },
                  courses: {
                    type: [
                      new mongoose.Schema(
                        {
                          // Exact approved grade version printed.
                          courseResultId: {
                            type: mongoose.Schema.Types.ObjectId,
                            ref: "CourseResultModel",
                          },
                          gradingScaleVersionId: {
                            type: mongoose.Schema.Types.ObjectId,
                            ref: "GradingScaleVersionModel",
                          },
                          courseCode: { type: String, trim: true },
                          courseName: multilingual,
                          credits: Number,
                          score: Number,
                          gradeLabel: { type: String, trim: true },
                          gradePoint: Number,
                          attemptNumber: Number,
                          // "no" for a repeated attempt left out of the GPA.
                          countsTowardGpa: {
                            type: String,
                            enum: ["yes", "no"],
                          },
                        },
                        { _id: false },
                      ),
                    ],
                    default: [],
                  },
                  termCredits: Number,
                  termGpa: Number,
                  cumulativeCredits: Number,
                  cumulativeGpa: Number,
                },
                { _id: false },
              ),
            ],
            default: [],
          },
          // Transferred or exempted courses, printed apart from term grades.
          recognizedCredits: {
            type: [
              new mongoose.Schema(
                {
                  creditRecognitionId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "AcademicCreditRecognitionModel",
                  },
                  courseCode: { type: String, trim: true },
                  courseName: multilingual,
                  credits: Number,
                  sourceName: multilingual,
                },
                { _id: false },
              ),
            ],
            default: [],
          },
          totalEarnedCredits: Number,
          cumulativeGpa: Number,
          majorGpa: Number,
          graduationApplicationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "GraduationApplicationModel",
          },
          conferredAt: Date, // Empty until the degree is awarded.
          awardTitle: multilingual,
          distinction: multilingual,
        },
        { _id: false },
      ),
      default: undefined,
    },
    // Certificates (documentType "temporary_certificate", "degree_certificate").
    certificate: {
      type: new mongoose.Schema(
        {
          graduationApplicationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "GraduationApplicationModel",
          },
          certificateName: multilingual,
          programName: multilingual,
          awardTitle: multilingual,
          distinction: multilingual,
          conferredAt: Date,
          validUntil: Date, // Temporary certificates only; empty = no expiry.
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
issuedDocumentSchema.index({
  tenantId: 1,
  personId: 1,
  documentType: 1,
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
issuedDocumentSchema.index({ tenantId: 1, issuanceRequestId: 1 });
// Finds the transcripts a grade change makes out of date.
issuedDocumentSchema.index({
  tenantId: 1,
  "transcript.terms.courses.courseResultId": 1,
  status: 1,
});

// One current certificate of each type per graduation.
issuedDocumentSchema.index(
  { tenantId: 1, "certificate.graduationApplicationId": 1, documentType: 1 },
  {
    unique: true,
    partialFilterExpression: {
      "certificate.graduationApplicationId": { $type: "objectId" },
      status: "current",
    },
  },
);

const IssuedDocumentModel = mongoose.model(
  "IssuedDocumentModel",
  issuedDocumentSchema,
);
module.exports = IssuedDocumentModel;
