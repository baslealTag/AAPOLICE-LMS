# StudentClassGroupModel

A class of students who study together in one term, such as "Mechanical Engineering Year 2, Class A, Semester 1 2026".

## Who uses it and when

- **The department** sets up classes each term.
- **Course offerings** are planned for classes.
- **Term registration** puts each student in one.
- **Timetable and advising** use it.

## Example

```js
{ code: "mech-y2-a-2026s1", name: { en: "Mechanical Year 2, Class A", am: "ሜካኒካል 2ኛ ዓመት ሀ" },
  academicTermId: s1_2026, programId: mechanical, curriculumVersionId: mech2026, studyPeriodId: year2sem1,
  sectionLabel: "A", capacity: 50, previousClassGroupId: mechY1A, status: "active" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `code` | text (lowercased) |  |  | Short name, unique in the term. |
| `name` | Amharic + English text | yes |  | Name shown to people. |
| `description` | Amharic + English text |  |  | Optional notes. |
| `academicTermId` | id of [AcademicTermModel](../AcademicTerm/README.md) |  |  | The one term it exists in. |
| `programId` | id of [ProgramModel](../Program/README.md) |  |  | Program. |
| `curriculumVersionId` | id of [CurriculumVersionModel](../CurriculumVersion/README.md) |  |  | Curriculum the class follows. |
| `studyPeriodId` | id (no `ref`) |  |  | Year and semester being studied, an item in the curriculum's `studyPeriods[]`. |
| `academicLevelId` | id of [AcademicLevelModel](../AcademicLevel/README.md) |  |  | Level. |
| `studyModeId` | id of [StudyModeModel](../StudyMode/README.md) |  |  | Study mode. |
| `campusId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Campus. |
| `organizationUnitId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Department responsible. |
| `cohortIds[]` | list of: id of [CohortModel](../Cohort/README.md) |  |  | Intakes normally found in it. |
| `sectionLabel` | text |  |  | A, B and so on. |
| `capacity` | number |  |  | Planned size of the class. |
| `previousClassGroupId` | id of [StudentClassGroupModel](../StudentClassGroup/README.md) |  |  | The same students' class last term. |
| `status` | `draft` \| `active` \| `closed` \| `cancelled` |  | `draft` | `draft`, `active`, `closed` or `cancelled`. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Lifecycle

`draft` → `active` → `closed` at the end of the term, or `cancelled`. Next term gets a new record.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `academicTermId`, `code` | **Unique** | A class code is used once per term. |
| `tenantId`, `academicTermId`, `programId`, `studyPeriodId`, `status` | Lookup | Classes of a program year. |
| `tenantId`, `academicTermId`, `campusId`, `studyModeId` | Lookup | Classes on a campus. |
| `tenantId`, `cohortIds`, `academicTermId` | Lookup | Classes of an intake. |
| `tenantId`, `previousClassGroupId` | Lookup | The class that follows this one. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `academicTermId` | [AcademicTermModel](../AcademicTerm/README.md) |
| `programId` | [ProgramModel](../Program/README.md) |
| `curriculumVersionId` | [CurriculumVersionModel](../CurriculumVersion/README.md) |
| `academicLevelId` | [AcademicLevelModel](../AcademicLevel/README.md) |
| `studyModeId` | [StudyModeModel](../StudyMode/README.md) |
| `campusId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `organizationUnitId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `cohortIds[]` | [CohortModel](../Cohort/README.md) |
| `previousClassGroupId` | [StudentClassGroupModel](../StudentClassGroup/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Ids without a `ref`** (`populate` does not work on these; the field tables say what each one identifies): `studyPeriodId`.

**Pointed to by**

| Model | Field |
| --- | --- |
| [StudentClassGroupModel](../StudentClassGroup/README.md) | `previousClassGroupId` |
| [CourseOfferingModel](../CourseOffering/README.md) | `classGroupIds[]` |
| [TeachingAssignmentModel](../TeachingAssignment/README.md) | `classGroupIds[]` |
| [StudentAdvisingAssignmentModel](../StudentAdvisingAssignment/README.md) | `classGroupId` |
| [StudentTermRegistrationModel](../StudentTermRegistration/README.md) | `classGroupId` |
| [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) | `classGroupId` |
| [TimetableEntryModel](../TimetableEntry/README.md) | `classGroupIds[]` |
| [ClassSessionModel](../ClassSession/README.md) | `classGroupIds[]` |
| [CourseLearningMaterialModel](../CourseLearningMaterial/README.md) | `audience.classGroupIds[]` |
| [AssessmentVersionModel](../AssessmentVersion/README.md) | `audience.classGroupIds[]` |
| [StudentAssessmentAssignmentModel](../StudentAssessmentAssignment/README.md) | `classGroupId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- `studyPeriodId` must be in `curriculumVersionId`, and the curriculum must belong to `programId`.
- Nothing counts members against `capacity`; the service must.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 05 course delivery and advising](../designs/BATCH_05_COURSE_DELIVERY_AND_ADVISING.md)
