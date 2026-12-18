# IssuedDocumentModel

**Purpose:** A generated official document (transcript, letter, registration slip...) with its number, letterhead, signatories, stamps and verification data.

## Example

Abebe's registration slip: `documentType: "registration_slip"`, `studentId` → Abebe, `termRegistrationId` → his T1 registration, letterhead → `registrar_2026` v1, stamps copied from the registrar's stamp.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `letterHeaderFooterVersionId` | LetterHeaderFooterVersionModel |
| `studentId` | StudentModel |
| `programEnrollmentId` | StudentProgramEnrollmentModel |
| `requestedBy` | UserModel |
| `issuedBy` | UserModel |
| `replacesId` | IssuedDocumentModel |
| `termRegistrationId` | StudentTermRegistrationModel |
| `academicTermId` | AcademicTermModel |
| `registrationSlip.courses[].studentCourseRegistrationId` | StudentCourseRegistrationModel |
| `signatories[].personId` | PersonModel |
| `stamps[].stampId` | StampModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| DocumentRevocationModel | `documentId` |
| IssuedDocumentModel | `replacesId` |
| StudentTermRegistrationModel | `currentSlipDocumentId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
