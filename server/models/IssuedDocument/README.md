# IssuedDocumentModel

An official document the university gave out, such as a transcript, registration slip, letter or receipt. It keeps everything needed to prove what it said and to verify it by QR code.

## Who uses it and when

- **The document service** creates it, on request or automatically.
- **Students** receive it.
- **Employers and others** scan the QR code to check that it is real.

## Example

```js
{ documentNumber: "AASTU-TR-2026-00077", documentType: "cumulative_transcript", copyType: "official",
  personId: sara, studentId: saraStudent, programEnrollmentId: saraBsc, issuanceRequestId: request55,
  transcriptFormatVersionId: format2026v1, verificationId: "k7Qp-93xZ",
  transcript: { terms: [ { sequence: 1, termGpa: 3.4, cumulativeGpa: 3.4, courses: [ /* … */ ] } ], cumulativeGpa: 3.4 },
  signatories: [ { name: { en: "Hana Bekele", am: "ሃና በቀለ" }, officialTitle: { en: "Registrar", am: "ሬጅስትራር" } } ],
  status: "current" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `documentNumber` | text |  |  | Number printed on the document. Its look is set in [RecordNumberFormatModel](../RecordNumberFormat/README.md). |
| `letterHeaderFooterVersionId` | id of [LetterHeaderFooterVersionModel](../LetterHeaderFooterVersion/README.md) |  |  | Letterhead used. |
| `documentType` | text (lowercased) |  |  | Kind of document, such as `registration_slip`, `semester_transcript` or `cumulative_transcript`. Free text, stored in lowercase. |
| `copyType` | `official` \| `student_copy` |  | `official` | `official`, or `student_copy` for the student's own use. |
| `personId` | id of [PersonModel](../Person/README.md) |  |  | Person the document is about. The only owner of an applicant's fee receipt. |
| `studentId` | id of [StudentModel](../Student/README.md) |  |  | The student. Empty when the person is not a student yet. |
| `programEnrollmentId` | id of [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |  |  | The program it is about. |
| `generatedAssetId` | text |  |  | **Path** of the newest PDF, copied from the current render. |
| `documentHash` | text |  |  | SHA-256 of the newest PDF file, copied from the current render. |
| `contentFingerprint` | text |  |  | SHA-256 of the **information** in the document. |
| `verificationId` | text |  |  | Public random id inside the QR code's address. |
| `verificationTokenHash` | text (hidden from queries by default) |  |  | Hash of the secret token. **Hidden** from normal queries. |
| `verificationTokenEncrypted` | text (hidden from queries by default) |  |  | The token, encrypted, to print the same QR again. **Hidden** from normal queries. |
| `verificationTokenKeyVersion` | text |  |  | Which key encrypted the token. |
| `status` | `current` \| `superseded` \| `revoked` |  | `current` | `current`, `superseded` or `revoked`. |
| `requestedBy` | id of [UserModel](../User/README.md) |  |  | Who asked for it. |
| `issuedBy` | id of [UserModel](../User/README.md) |  |  | Who issued it. |
| `issuedAt` | date |  | now | When. |
| `replacesId` | id of [IssuedDocumentModel](../IssuedDocument/README.md) |  |  | The older document this one replaces. |
| `recordSnapshot` | any JSON value |  |  | Free-form copy of the content, for types without their own section below. |
| `termRegistrationId` | id of [StudentTermRegistrationModel](../StudentTermRegistration/README.md) |  |  | For a slip: the term registration. |
| `academicTermId` | id of [AcademicTermModel](../AcademicTerm/README.md) |  |  | For documents about one term. |
| `registrationSlip` | object, see below |  |  | Content of a registration slip. |
| `transcriptFormatVersionId` | id of [TranscriptFormatVersionModel](../TranscriptFormatVersion/README.md) |  |  | Layout of the transcript. |
| `issuanceRequestId` | id of [DocumentIssuanceRequestModel](../DocumentIssuanceRequest/README.md) |  |  | The request it answers. Empty for automatic documents. |
| `currentRenderId` | id of [IssuedDocumentRenderModel](../IssuedDocumentRender/README.md) |  |  | The newest finished PDF. |
| `transcript` | object, see below |  |  | Content of a transcript, exactly as printed. |
| `certificate` | object, see below |  |  | Only for `temporary_certificate` and `degree_certificate`: what is printed on it. |
| `signatories[]` | list of objects, see below |  |  | People who signed, copied when issued. |
| `stamps[]` | list of objects, see below |  |  | Stamps on it, copied when issued. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `registrationSlip`

Content of a registration slip. Missing on other types.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `finalizedAt` | date |  |  | When the registration was finalized. |
| `totalCredits` | number |  |  | Total credits. |
| `courses[]` | list of objects, see below |  |  | Courses on the slip. |

### `registrationSlip.courses[]`

Courses on the slip.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `studentCourseRegistrationId` | id of [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) |  |  | The course registration. |
| `courseCode` | text |  |  | Code as printed. |
| `courseName` | Amharic + English text |  |  | Name as printed. |
| `credits` | number |  |  | Credits. |
| `sectionLabel` | text |  |  | Section. |

### `transcript`

Content of a transcript, exactly as printed. Missing on other types.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `programName` | Amharic + English text |  |  | Program. |
| `academicLevelName` | Amharic + English text |  |  | Level, such as Bachelor. |
| `admissionDate` | date |  |  | Date of admission. |
| `completionDate` | date |  |  | Date of completion. |
| `academicPolicyVersionId` | id of [AcademicPolicyVersionModel](../AcademicPolicyVersion/README.md) |  |  | Rules behind the GPA. |
| `gradingScaleVersionIds[]` | list of: id of [GradingScaleVersionModel](../GradingScaleVersion/README.md) |  |  | Grading scales used. |
| `terms[]` | list of objects, see below |  |  | One entry per term. |
| `recognizedCredits[]` | list of objects, see below |  |  | Transferred or exempted courses, printed separately. |
| `totalEarnedCredits` | number |  |  | All credits earned. |
| `cumulativeGpa` | number |  |  | CGPA. |
| `majorGpa` | number |  |  | GPA of major courses. |
| `graduationApplicationId` | id of [GraduationApplicationModel](../GraduationApplication/README.md) |  |  | The graduation, if any. |
| `conferredAt` | date |  |  | When the degree was awarded. Empty before. |
| `awardTitle` | Amharic + English text |  |  | Title of the degree. |
| `distinction` | Amharic + English text |  |  | Distinction. |

### `transcript.terms[]`

One entry per term.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `sequence` | number |  |  | Printing order. |
| `academicTermId` | id of [AcademicTermModel](../AcademicTerm/README.md) |  |  | The term. |
| `termName` | Amharic + English text |  |  | Name as printed. |
| `academicStandingId` | id of [StudentAcademicStandingModel](../StudentAcademicStanding/README.md) |  |  | Standing version used. |
| `standing` | text |  |  | Standing as printed. |
| `courses[]` | list of objects, see below |  |  | Courses of the term. |
| `termCredits` | number |  |  | Credits of the term. |
| `termGpa` | number |  |  | GPA of the term. |
| `cumulativeCredits` | number |  |  | Credits up to this term. |
| `cumulativeGpa` | number |  |  | CGPA up to this term. |

### `transcript.terms[].courses[]`

Courses of the term.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `courseResultId` | id of [CourseResultModel](../CourseResult/README.md) |  |  | Exact approved grade version printed. |
| `gradingScaleVersionId` | id of [GradingScaleVersionModel](../GradingScaleVersion/README.md) |  |  | Grading scale of this grade. |
| `courseCode` | text |  |  | Code. |
| `courseName` | Amharic + English text |  |  | Name. |
| `credits` | number |  |  | Credits. |
| `score` | number |  |  | Score out of 100. |
| `gradeLabel` | text |  |  | Letter. |
| `gradePoint` | number |  |  | Points. |
| `attemptNumber` | number |  |  | Which attempt at the course. |
| `countsTowardGpa` | `yes` \| `no` |  |  | `no` for an attempt left out of the GPA. |

### `transcript.recognizedCredits[]`

Transferred or exempted courses, printed separately.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `creditRecognitionId` | id of [AcademicCreditRecognitionModel](../AcademicCreditRecognition/README.md) |  |  | The recognition. |
| `courseCode` | text |  |  | Code. |
| `courseName` | Amharic + English text |  |  | Name. |
| `credits` | number |  |  | Credits recognized. |
| `sourceName` | Amharic + English text |  |  | Where it was studied. |

### `signatories[]`

People who signed, copied when issued. On a transcript they are in the order of the format's `signatureBlocks`.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `personId` | id of [PersonModel](../Person/README.md) |  |  | The person. |
| `signature` | text |  |  | Picture of the signature, as Base64 text. |
| `name` | Amharic + English text |  |  | Name as printed. |
| `officialTitle` | Amharic + English text |  |  | Title as printed. |
| `signatureHash` | text |  |  | Hash of the picture. |

### `stamps[]`

Stamps on it, copied when issued.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `stampId` | id of [StampModel](../Stamp/README.md) |  |  | The stamp. |
| `stampType` | `letter` \| `attachment` \| `other` |  |  | Kind of stamp. |
| `stamp` | text |  |  | Picture of the stamp. |
| `stampHash` | text |  |  | Hash of the picture. |

### `certificate`

What is printed on a certificate, copied when it was issued.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `graduationApplicationId` | id of [GraduationApplicationModel](../GraduationApplication/README.md) |  |  | The graduation. |
| `certificateName` | Amharic + English text |  |  | Name of the graduate. |
| `programName` | Amharic + English text |  |  | Program. |
| `awardTitle` | Amharic + English text |  |  | Degree title. |
| `distinction` | Amharic + English text |  |  | Distinction, if any. |
| `conferredAt` | date |  |  | When the degree was conferred. |
| `validUntil` | date |  |  | Temporary certificates only. Empty = no expiry. |

## Lifecycle

| Status | Meaning | QR code shows |
| --- | --- | --- |
| `current` | Valid | valid |
| `superseded` | A newer document replaced it (its `replacesId` points here) | replaced |
| `revoked` | Cancelled; the reason is in DocumentRevocation | not valid |

The content never changes. If a grade is corrected, a **new** document is issued.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `documentNumber` | **Unique** | Each number is used once in a university. |
| `verificationId` | **Unique**, only when `verificationId` is set | Finds a scanned document, whatever the university. |
| `tenantId`, `studentId`, `documentType`, `programEnrollmentId`, `status`, `issuedAt` | Lookup | A student's documents, newest first. |
| `tenantId`, `personId`, `documentType`, `issuedAt` | Lookup | A person's documents, newest first. |
| `tenantId`, `replacesId` | Lookup | The document that replaced this one. |
| `tenantId`, `termRegistrationId` | **Unique**, only when `termRegistrationId` is set and `documentType` is `registration_slip` and `status` is `current` | Only one current slip per term registration. |
| `tenantId`, `academicTermId`, `documentType`, `status` | Lookup | Documents of a term. |
| `tenantId`, `issuanceRequestId` | Lookup | Documents made for a request. |
| `tenantId`, `transcript.terms.courses.courseResultId`, `status` | Lookup | Transcripts that a grade change makes out of date. |
| `tenantId`, `certificate.graduationApplicationId`, `documentType` | **Unique**, only when `certificate.graduationApplicationId` is set and `status` is `current` | One current certificate of each type per graduation. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `letterHeaderFooterVersionId` | [LetterHeaderFooterVersionModel](../LetterHeaderFooterVersion/README.md) |
| `personId` | [PersonModel](../Person/README.md) |
| `studentId` | [StudentModel](../Student/README.md) |
| `programEnrollmentId` | [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |
| `requestedBy` | [UserModel](../User/README.md) |
| `issuedBy` | [UserModel](../User/README.md) |
| `replacesId` | [IssuedDocumentModel](../IssuedDocument/README.md) |
| `termRegistrationId` | [StudentTermRegistrationModel](../StudentTermRegistration/README.md) |
| `academicTermId` | [AcademicTermModel](../AcademicTerm/README.md) |
| `registrationSlip.courses[].studentCourseRegistrationId` | [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) |
| `transcriptFormatVersionId` | [TranscriptFormatVersionModel](../TranscriptFormatVersion/README.md) |
| `issuanceRequestId` | [DocumentIssuanceRequestModel](../DocumentIssuanceRequest/README.md) |
| `currentRenderId` | [IssuedDocumentRenderModel](../IssuedDocumentRender/README.md) |
| `transcript.academicPolicyVersionId` | [AcademicPolicyVersionModel](../AcademicPolicyVersion/README.md) |
| `transcript.gradingScaleVersionIds[]` | [GradingScaleVersionModel](../GradingScaleVersion/README.md) |
| `transcript.terms[].academicTermId` | [AcademicTermModel](../AcademicTerm/README.md) |
| `transcript.terms[].academicStandingId` | [StudentAcademicStandingModel](../StudentAcademicStanding/README.md) |
| `transcript.terms[].courses[].courseResultId` | [CourseResultModel](../CourseResult/README.md) |
| `transcript.terms[].courses[].gradingScaleVersionId` | [GradingScaleVersionModel](../GradingScaleVersion/README.md) |
| `transcript.recognizedCredits[].creditRecognitionId` | [AcademicCreditRecognitionModel](../AcademicCreditRecognition/README.md) |
| `transcript.graduationApplicationId` | [GraduationApplicationModel](../GraduationApplication/README.md) |
| `signatories[].personId` | [PersonModel](../Person/README.md) |
| `stamps[].stampId` | [StampModel](../Stamp/README.md) |
| `createdBy` | [UserModel](../User/README.md) |
| `certificate.graduationApplicationId` | [GraduationApplicationModel](../GraduationApplication/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [DocumentRevocationModel](../DocumentRevocation/README.md) | `documentId` |
| [IssuedDocumentModel](../IssuedDocument/README.md) | `replacesId` |
| [StudentTermRegistrationModel](../StudentTermRegistration/README.md) | `currentSlipDocumentId` |
| [GradeChangeRequestModel](../GradeChangeRequest/README.md) | `application.affectedDocumentIds[]` |
| [GraduationApplicationModel](../GraduationApplication/README.md) | `conferral.certificateDocumentId` |
| [DocumentIssuanceRequestModel](../DocumentIssuanceRequest/README.md) | `issuance.issuedDocumentId` |
| [IssuedDocumentRenderModel](../IssuedDocumentRender/README.md) | `issuedDocumentId` |
| [PaymentModel](../Payment/README.md) | `receiptDocumentId` |
| [GraduationApplicationModel](../GraduationApplication/README.md) | `conferral.temporaryCertificateDocumentId` |
| [CertificateDecisionModel](../CertificateDecision/README.md) | `issuedDocumentId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Put only approved, current grades into a transcript.
- Show `student_copy` clearly on the verification page.
- Never put `verificationTokenHash` in the QR code.

## Known gaps in the current code

- `documentNumber` is unique without a filter and is not marked required. A second document saved without a number in the same university is refused. Always assign the number before saving.

## See also

- [Batch 14 financial policies and cost sharing](../designs/BATCH_14_FINANCIAL_POLICIES_AND_COST_SHARING.md)
- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 06 term registration and add drop](../designs/BATCH_06_TERM_REGISTRATION_AND_ADD_DROP.md)
- [Batch 11 transcripts and document issuance](../designs/BATCH_11_TRANSCRIPTS_AND_DOCUMENT_ISSUANCE.md)
