# AcademicTermModel

**Purpose:** One term (semester) inside an academic year, with its dates and calendar events such as registration week or exams.

## Example

`AY2025-2026-T1` points to `AY2025-2026` with `academicYearId`. Course offerings, class groups and term registrations for that semester all point to this term.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `academicYearId` | AcademicYearModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `importBatchId` (The import that created the record (only for imported records).); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| RegistrationCampaignModel | `academicTermId` |
| IssuedDocumentModel | `academicTermId` |
| StudentClassGroupModel | `academicTermId` |
| CourseOfferingModel | `academicTermId` |
| StudentAdvisingAssignmentModel | `academicTermId` |
| StudentTermRegistrationModel | `academicTermId` |
| CourseSelectionRequestModel | `academicTermId` |
| StudentCourseRegistrationModel | `academicTermId` |
| TimetableEntryModel | `academicTermId` |
| ClassSessionModel | `academicTermId` |
| ELearningCourseModel | `academicTermId` |
| CourseResultModel | `academicTermId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
