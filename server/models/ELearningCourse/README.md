# ELearningCourseModel

The online workspace of one course section. Teaching plan, materials and assessments hang from it.

## Who uses it and when

- **The instructor** sets it up and publishes it.
- **Enrolled students** study in it.

## Example

```js
{ courseOfferingId: math201A, courseId: math201, courseVersionId: math201v3, academicTermId: s1_2026,
  title: { en: "Applied Mathematics II, Section A", am: "ተግባራዊ ሂሳብ II, ሀ" }, copiedFromId: math201LastYear, status: "published" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `courseOfferingId` | id of [CourseOfferingModel](../CourseOffering/README.md) |  |  | The section it belongs to. |
| `courseId` | id of [CourseModel](../Course/README.md) |  |  | The course, copied from the offering. |
| `courseVersionId` | id of [CourseVersionModel](../CourseVersion/README.md) |  |  | The course content, copied from the offering. |
| `academicTermId` | id of [AcademicTermModel](../AcademicTerm/README.md) |  |  | The term, copied from the offering. |
| `title` | Amharic + English text | yes |  | Title shown to students. Starts as the course title. |
| `description` | Amharic + English text |  |  | Welcome text. |
| `coverImagePath` | text |  |  | Path of the cover picture. |
| `copiedFromId` | id of [ELearningCourseModel](../ELearningCourse/README.md) |  |  | Earlier workspace its content was copied from. |
| `status` | `draft` \| `published` \| `archived` |  | `draft` | `draft` = only staff, `published` = students too, `archived` = over. |
| `publishedAt` | date |  |  | When it was published. |
| `archivedAt` | date |  |  | When it was archived. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Lifecycle

`draft` → `published` → `archived`.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `courseOfferingId` | **Unique** | One workspace per section. |
| `tenantId`, `academicTermId`, `status` | Lookup | Workspaces of a term. |
| `tenantId`, `courseId`, `academicTermId` | Lookup | Earlier workspaces of a course, for copying. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `courseOfferingId` | [CourseOfferingModel](../CourseOffering/README.md) |
| `courseId` | [CourseModel](../Course/README.md) |
| `courseVersionId` | [CourseVersionModel](../CourseVersion/README.md) |
| `academicTermId` | [AcademicTermModel](../AcademicTerm/README.md) |
| `copiedFromId` | [ELearningCourseModel](../ELearningCourse/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [ELearningCourseModel](../ELearningCourse/README.md) | `copiedFromId` |
| [CourseTeachingPlanModel](../CourseTeachingPlan/README.md) | `eLearningCourseId` |
| [CourseLearningMaterialModel](../CourseLearningMaterial/README.md) | `eLearningCourseId` |
| [AssessmentModel](../Assessment/README.md) | `eLearningCourseId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Check access on every request: instructors need an active TeachingAssignment, students an `enrolled` StudentCourseRegistration for the offering.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 08a elearning course and materials](../designs/BATCH_08A_ELEARNING_COURSE_AND_MATERIALS.md)
