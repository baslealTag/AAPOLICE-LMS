# StudentClassGroupModel

**Purpose:** A class (section) of students of one program stage in one term, for example "Mech Year 2 Class A".

## Example

"Mech Y2 A" for AY2025-2026-T1 has `curriculumVersionId` → mech 2026 and `studyPeriodId` → Year 2 Sem 1. Offerings planned for it list it in `classGroupIds`.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `academicTermId` | AcademicTermModel |
| `programId` | ProgramModel |
| `curriculumVersionId` | CurriculumVersionModel |
| `academicLevelId` | AcademicLevelModel |
| `studyModeId` | StudyModeModel |
| `campusId` | OrganizationUnitModel |
| `organizationUnitId` | OrganizationUnitModel |
| `cohortIds[]` | CohortModel |
| `previousClassGroupId` | StudentClassGroupModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `importBatchId` (The import that created the record (only for imported records).); `createdBy` (The user who created the record.)

### Embedded ids (no `ref`)

These ObjectId fields have no `ref`, so Mongoose `populate` does not work on them. Most hold the `_id` of an item inside another document's array (load that document and find the item by id). `CONFUSING_FIELDS.md` explains each one.

- `studyPeriodId`

### Pointed to by

| Model | Field |
| --- | --- |
| StudentClassGroupModel | `previousClassGroupId` |
| CourseOfferingModel | `classGroupIds[]` |
| TeachingAssignmentModel | `classGroupIds[]` |
| StudentAdvisingAssignmentModel | `classGroupId` |
| StudentTermRegistrationModel | `classGroupId` |
| StudentCourseRegistrationModel | `classGroupId` |
| TimetableEntryModel | `classGroupIds[]` |
| ClassSessionModel | `classGroupIds[]` |
| CourseLearningMaterialModel | `audience.classGroupIds[]` |
| AssessmentVersionModel | `audience.classGroupIds[]` |
| StudentAssessmentAssignmentModel | `classGroupId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
