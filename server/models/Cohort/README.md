# CohortModel

**Purpose:** An intake group: everyone admitted in the same intake, for example "2024 first-term intake".

## Example

A student's program enrollment has `cohortId` → "2024 intake". A registration campaign can target that cohort with `cohortIds`.

## Relationships

### This model points to

No links to other models apart from the standard ones below.

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| PathwayChoiceWindowModel | `cohortIds[]` |
| StudentProgramEnrollmentModel | `cohortId` |
| LetterHeaderFooterVersionModel | `cohortIds[]` |
| RegistrationCampaignModel | `cohortIds[]` |
| AdmissionApplicationModel | `cohortId` |
| InitialStudentRegistrationModel | `placement.cohortId` |
| StudentClassGroupModel | `cohortIds[]` |
| StudentAdvisingAssignmentModel | `cohortId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
