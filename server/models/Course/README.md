# CourseModel

The permanent identity of a course: its code (MATH201) and the department that owns it. The title and content are in CourseVersion, because they change over time.

## Who uses it and when

- **The owning department** adds courses.
- **Curricula, offerings and prerequisites** refer to it directly or through its versions.

## Example

```js
{ code: "math201", organizationUnitId: mathematicsDept, currentVersionId: math201v3, status: "active" }
```
To show "MATH201 Applied Mathematics II", read `currentVersionId` → `CourseVersion.name`.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `code` | text (lowercased) |  |  | Course code. Stored in lowercase. |
| `description` | Amharic + English text |  |  | Optional general note. The official description is in the version. |
| `organizationUnitId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Department that owns the course. |
| `currentVersionId` | id of [CourseVersionModel](../CourseVersion/README.md) |  |  | The version new work should use. |
| `status` | `active` \| `retired` |  | `active` | `active` can be used, `retired` is not offered any more. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Lifecycle

`active` → `retired`. A retired course stays, because results and old curricula refer to it. Changing content does **not** change the Course; it adds a CourseVersion and moves `currentVersionId`.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `code` | **Unique** | Each course code exists once in a university. |
| `tenantId`, `organizationUnitId`, `status`, `code` | Lookup | A department's active courses in code order. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `organizationUnitId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `currentVersionId` | [CourseVersionModel](../CourseVersion/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [CourseVersionModel](../CourseVersion/README.md) | `courseId` |
| [CurriculumVersionModel](../CurriculumVersion/README.md) | `requirements[].prerequisites[].courseId` |
| [CurriculumVersionModel](../CurriculumVersion/README.md) | `requirements[].corequisiteCourseIds[]` |
| [CourseOfferingModel](../CourseOffering/README.md) | `courseId` |
| [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) | `courseId` |
| [ELearningCourseModel](../ELearningCourse/README.md) | `courseId` |
| [QuestionBankModel](../QuestionBank/README.md) | `courseIds[]` |
| [QuestionModel](../Question/README.md) | `courseIds[]` |
| [ReadmissionRequestModel](../ReadmissionRequest/README.md) | `coursesToRepeat[].courseId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- `currentVersionId` must be a version of this same course.
- Create the course and its first version together, then set `currentVersionId`.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 01 academic foundation](../designs/BATCH_01_ACADEMIC_FOUNDATION.md)
- [Batch 01 controller contracts](../designs/BATCH_01_CONTROLLER_CONTRACTS.md)
