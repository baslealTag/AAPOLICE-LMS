# CourseVersionModel

One edition of a course's content: title, contact hours, learning outcomes and syllabus. When the content changes, a new version is added and the old one is kept.

## Who uses it and when

- **The owning department** writes and updates versions.
- **Curriculum requirements and course offerings** store the exact version.
- **Teaching plans and questions** point to its learning outcomes.

## Example

```js
{ courseId: math201, version: 3, name: { en: "Applied Mathematics II", am: "ተግባራዊ ሂሳብ II" },
  contactHours: [ { name: { en: "Lecture" }, totalHours: 48 }, { name: { en: "Tutorial" }, totalHours: 32 } ],
  learningOutcomes: [ { description: { en: "Evaluate double and triple integrals", am: "…" } } ],
  previousVersionId: math201v2, validFrom: "2026-09-11", status: "active" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `courseId` | id of [CourseModel](../Course/README.md) |  |  | The course this is an edition of. |
| `version` | number |  | `1` | Version number, starting at 1. |
| `name` | Amharic + English text | yes |  | Course title. |
| `description` | Amharic + English text |  |  | Official course description. |
| `academicLevelIds[]` | list of: id of [AcademicLevelModel](../AcademicLevel/README.md) |  |  | Levels the content is meant for. |
| `contactHours[]` | list of objects, see below |  |  | Teaching hours by kind. |
| `learningOutcomes[]` | list of objects, see below |  |  | What students should be able to do afterwards. |
| `syllabusPath` | text |  |  | Path of the uploaded syllabus. |
| `validFrom` | date |  |  | When this version starts to apply. |
| `validUntil` | date |  |  | First moment it no longer applies. Empty means no end. |
| `previousVersionId` | id of [CourseVersionModel](../CourseVersion/README.md) |  |  | The version it replaces. |
| `status` | `active` \| `retired` |  | `active` | `active` or `retired`. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `contactHours[]`

Teaching hours by kind.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `name` | Amharic + English text |  |  | Kind of teaching, such as Lecture or Laboratory. |
| `totalHours` | number |  |  | Hours in the whole course, not per week. |

### `learningOutcomes[]`

What students should be able to do afterwards. Each has its own `_id`, which other models store.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `description` | Amharic + English text | yes |  | The outcome. |

## Lifecycle

Created complete as `active`, later `retired`. There is no draft state. Do not edit a version already used by a curriculum or class. Add the next one, set `previousVersionId`, and move `Course.currentVersionId`.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `courseId`, `version` | **Unique** | A version number is used once per course. |
| `tenantId`, `courseId`, `status`, `validFrom` | Lookup | Newest usable version of a course. |
| `tenantId`, `status`, `name.en` | Lookup | Search courses by English title. |
| `tenantId`, `status`, `name.am` | Lookup | Search courses by Amharic title. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `courseId` | [CourseModel](../Course/README.md) |
| `academicLevelIds[]` | [AcademicLevelModel](../AcademicLevel/README.md) |
| `previousVersionId` | [CourseVersionModel](../CourseVersion/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [CourseModel](../Course/README.md) | `currentVersionId` |
| [CourseVersionModel](../CourseVersion/README.md) | `previousVersionId` |
| [CurriculumVersionModel](../CurriculumVersion/README.md) | `requirements[].courseVersionId` |
| [CurriculumVersionModel](../CurriculumVersion/README.md) | `requirements[].prerequisites[].acceptedCourseVersionIds[]` |
| [CourseOfferingModel](../CourseOffering/README.md) | `courseVersionId` |
| [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) | `courseVersionId` |
| [ELearningCourseModel](../ELearningCourse/README.md) | `courseVersionId` |
| [QuestionModel](../Question/README.md) | `learningOutcomes[].courseVersionId` |
| [CourseResultModel](../CourseResult/README.md) | `courseVersionId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Keep outcome `_id`s stable while editing, because teaching plans and questions refer to them.
- Several versions may be `active` at once. `Course.currentVersionId` decides which is used for new work.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 01 academic foundation](../designs/BATCH_01_ACADEMIC_FOUNDATION.md)
- [Batch 01 controller contracts](../designs/BATCH_01_CONTROLLER_CONTRACTS.md)
