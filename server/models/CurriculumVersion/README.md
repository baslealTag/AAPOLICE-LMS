# CurriculumVersionModel

One version of a program's course list: which courses a student must pass, how many credits each gives, what must be passed first, and how many credits are needed to finish. Each student is tied to one exact version.

## Who uses it and when

- **The department** drafts it, and the academic office publishes it.
- **Enrollment and placement** store the student's version.
- **Registration** checks prerequisites and credits against it.
- **Graduation checks** use the requirements and minimum credits.

## Example

```js
{ programId: mechanical, seriesCode: "mech_regular", code: "mech_regular_2026", version: 1, regularTermsPerStudyYear: 2,
  studyPeriods: [ { name: { en: "Year 2 Semester 1", am: "…" }, studyYear: 2, termNumber: 1, sequence: 3 } ],
  requirements: [ { courseVersionId: dynamicsV2, credits: 4, courseCategory: "major_compulsory",
                    prerequisites: [ { courseId: math101, acceptedCourseVersionIds: [] },
                                     { courseId: physics101, acceptedCourseVersionIds: [] } ] } ],
  completionRequirements: { minimumCredits: 168 }, status: "active" }
```
To take Dynamics, a student must have passed Mathematics I **and** Physics I, in any version.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university. |
| `programId` | id of [ProgramModel](../Program/README.md) |  |  | The program it belongs to. |
| `code` | text (lowercased) |  |  | Name of this one version. |
| `seriesCode` | text (lowercased) |  |  | Name of the family it belongs to, such as the regular or evening curriculum. |
| `name` | Amharic + English text | yes |  | Title. |
| `description` | Amharic + English text |  |  | Optional notes. |
| `version` | number |  | `1` | Number inside the series, starting at 1. |
| `academicLevelIds[]` | list of: id of [AcademicLevelModel](../AcademicLevel/README.md) |  |  | Levels it is for. Empty means no limit stated. |
| `studyModeIds[]` | list of: id of [StudyModeModel](../StudyMode/README.md) |  |  | Study modes it is for. Empty means no limit stated. |
| `regularTermsPerStudyYear` | number |  |  | Regular terms in one study year, usually 2. |
| `studyPeriods[]` | list of objects, see below |  |  | The program's own timeline: Year 1 Semester 1, and so on. |
| `requirements[]` | list of objects, see below |  |  | The courses to pass. |
| `completionRequirements` | object, see below |  |  | What is needed to finish, besides passing all courses. |
| `validFrom` | date |  |  | New students are put on it from this date. |
| `validUntil` | date |  |  | First moment it no longer takes new students. |
| `previousVersionId` | id of [CurriculumVersionModel](../CurriculumVersion/README.md) |  |  | The version it replaces. |
| `status` | `draft` \| `active` \| `retired` |  | `draft` | `draft`, `active` or `retired`. |
| `publishedAt` | date |  |  | When it became active. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `studyPeriods[]`

The program's own timeline: Year 1 Semester 1, and so on. Each has an `_id` that class groups store.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `name` | Amharic + English text | yes |  | Name of the period. |
| `studyYear` | number |  |  | Year of study. |
| `termNumber` | number |  |  | Term within that year. |
| `isRegular` | `yes` \| `no` |  | `yes` | `no` for an extra period such as a summer internship. |
| `sequence` | number |  |  | Overall order from the first period to the last. |

### `requirements[]`

The courses to pass. **All** of them are compulsory. Each has an `_id` that registrations and results store.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `courseVersionId` | id of [CourseVersionModel](../CourseVersion/README.md) |  |  | Exact course content required. |
| `credits` | number |  |  | Credits this program gives for it. |
| `courseCategory` | `major_compulsory` \| `supporting_common` |  |  | Whether it is a major course or a supporting/common one. Only a label. |
| `academicLevelId` | id of [AcademicLevelModel](../AcademicLevel/README.md) |  |  | Level of the course, for programs that cover two levels. |
| `prerequisites[]` | list of objects, see below |  |  | Courses to pass **before** this one. |
| `corequisiteCourseIds[]` | list of: id of [CourseModel](../Course/README.md) |  |  | Courses to take in the same term, unless already passed. |

### `requirements[].prerequisites[]`

Courses to pass **before** this one. All entries are needed.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `courseId` | id of [CourseModel](../Course/README.md) |  |  | Course that must be passed. |
| `acceptedCourseVersionIds[]` | list of: id of [CourseVersionModel](../CourseVersion/README.md) |  |  | Versions that count. Empty means any version of that course. |

### `completionRequirements`

What is needed to finish, besides passing all courses.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `minimumCredits` | number |  |  | Total credits needed. |

## Lifecycle

`draft` → `active` → `retired`. Once active, do not change it: students are tied to it. A changed credit value or course means a new version. `retired` means no **new** students; current ones finish on it.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `programId`, `code` | **Unique** | Each curriculum code exists once per program. |
| `tenantId`, `programId`, `seriesCode`, `version` | **Unique** | A version number is used once per series. |
| `tenantId`, `programId`, `status`, `validFrom` | Lookup | Newest active curriculum of a program. |
| `tenantId`, `programId`, `studyModeIds`, `status` | Lookup | Curricula for a study mode. |
| `tenantId`, `requirements.courseVersionId` | Lookup | Finds curricula that use a course version. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `programId` | [ProgramModel](../Program/README.md) |
| `academicLevelIds[]` | [AcademicLevelModel](../AcademicLevel/README.md) |
| `studyModeIds[]` | [StudyModeModel](../StudyMode/README.md) |
| `requirements[].courseVersionId` | [CourseVersionModel](../CourseVersion/README.md) |
| `requirements[].academicLevelId` | [AcademicLevelModel](../AcademicLevel/README.md) |
| `requirements[].prerequisites[].courseId` | [CourseModel](../Course/README.md) |
| `requirements[].prerequisites[].acceptedCourseVersionIds[]` | [CourseVersionModel](../CourseVersion/README.md) |
| `requirements[].corequisiteCourseIds[]` | [CourseModel](../Course/README.md) |
| `previousVersionId` | [CurriculumVersionModel](../CurriculumVersion/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [CurriculumVersionModel](../CurriculumVersion/README.md) | `previousVersionId` |
| [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) | `curriculumVersionId` |
| [StudentProgramPlacementModel](../StudentProgramPlacement/README.md) | `curriculumVersionId` |
| [InitialStudentRegistrationModel](../InitialStudentRegistration/README.md) | `placement.curriculumVersionId` |
| [StudentClassGroupModel](../StudentClassGroup/README.md) | `curriculumVersionId` |
| [CourseOfferingModel](../CourseOffering/README.md) | `curriculumRequirements[].curriculumVersionId` |
| [StudentTermRegistrationModel](../StudentTermRegistration/README.md) | `curriculumVersionId` |
| [CourseSelectionRequestModel](../CourseSelectionRequest/README.md) | `additions[].curriculumVersionId` |
| [CourseSelectionRequestModel](../CourseSelectionRequest/README.md) | `removals[].curriculumVersionId` |
| [CourseSelectionRequestModel](../CourseSelectionRequest/README.md) | `resultingLoad[].curriculumVersionId` |
| [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) | `creditApplications[].curriculumVersionId` |
| [CourseResultModel](../CourseResult/README.md) | `creditApplications[].curriculumVersionId` |
| [AcademicCreditRecognitionModel](../AcademicCreditRecognition/README.md) | `curriculumVersionId` |
| [StudentAcademicStandingModel](../StudentAcademicStanding/README.md) | `curriculumVersionId` |
| [GraduationApplicationModel](../GraduationApplication/README.md) | `curriculumVersionId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Each course appears once.
- Prerequisites must not form a circle.
- `minimumCredits` should be reachable with the listed requirements.
- Registration, not the schema, checks prerequisites and corequisites.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 01 academic foundation](../designs/BATCH_01_ACADEMIC_FOUNDATION.md)
- [Batch 01 controller contracts](../designs/BATCH_01_CONTROLLER_CONTRACTS.md)
