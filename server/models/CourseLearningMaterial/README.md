# CourseLearningMaterialModel

One learning resource in a course workspace: a file, link, note, reading or video, with its versions and visibility.

## Who uses it and when

- **The instructor** uploads and publishes it.
- **Students** open it when it is available to them.

## Example

```js
{ eLearningCourseId: math201AWeb, materialType: "file", title: { en: "Lecture 3 slides", am: "ትምህርት 3 ስላይድ" },
  filePaths: ["/private/materials/lecture3-v2.pdf"], familyId: lecture3v1, version: 2, current: "yes",
  availableFrom: "2026-09-20T05:00Z", status: "published" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `eLearningCourseId` | id of [ELearningCourseModel](../ELearningCourse/README.md) |  |  | The workspace. |
| `courseOfferingId` | id of [CourseOfferingModel](../CourseOffering/README.md) |  |  | The section. |
| `courseTeachingPlanId` | id of [CourseTeachingPlanModel](../CourseTeachingPlan/README.md) |  |  | Teaching plan version its unit comes from. |
| `teachingPlanUnitId` | id (no `ref`) |  |  | Unit it belongs to, an item in that plan's `units[]`. |
| `materialType` | `file` \| `link` \| `note` \| `reading` \| `video` \| `other` |  |  | Kind of resource. |
| `title` | Amharic + English text | yes |  | Title. |
| `description` | Amharic + English text |  |  | Short description. |
| `body` | Amharic + English text |  |  | Text of a note. |
| `filePaths[]` | list of: text |  |  | Paths of private files. |
| `externalUrl` | text |  |  | Address of a link or online video. |
| `sequence` | number |  |  | Order inside the unit. |
| `audience` | object, see below |  |  | Who may see it. |
| `availableFrom` | date |  |  | Visible from this time. |
| `availableUntil` | date |  |  | Hidden after this time. |
| `downloadable` | `yes` \| `no` |  | `yes` | `no` = view only. |
| `familyId` | id of [CourseLearningMaterialModel](../CourseLearningMaterial/README.md) |  |  | The first version's `_id`, shared by all versions. |
| `version` | number |  | `1` | Version number, starting at 1. |
| `previousVersionId` | id of [CourseLearningMaterialModel](../CourseLearningMaterial/README.md) |  |  | The version before. |
| `current` | `yes` \| `no` |  | `yes` | `yes` for the newest version in use. |
| `status` | `draft` \| `published` \| `withdrawn` |  | `draft` | `draft`, `published` or `withdrawn`. |
| `publishedAt` | date |  |  | When it was published. |
| `publishedBy` | id of [UserModel](../User/README.md) |  |  | Who published it. |
| `teachingAssignmentId` | id of [TeachingAssignmentModel](../TeachingAssignment/README.md) |  |  | The author's teaching assignment. |
| `copiedFromId` | id of [CourseLearningMaterialModel](../CourseLearningMaterial/README.md) |  |  | Material from an earlier term it was copied from. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `audience`

Who may see it.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `classGroupIds[]` | list of: id of [StudentClassGroupModel](../StudentClassGroup/README.md) |  |  | Only these classes. Empty means every enrolled student. |

## Lifecycle

`draft` → `published` → `withdrawn`. Changing a published material creates a new version; the old one becomes `current: "no"`.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `eLearningCourseId`, `teachingPlanUnitId`, `sequence` | Lookup | Materials of a unit in order. |
| `tenantId`, `eLearningCourseId`, `status`, `availableFrom` | Lookup | Materials students can see. |
| `tenantId`, `previousVersionId` | Lookup | The version that follows this one. |
| `tenantId`, `familyId`, `version` | **Unique**, only when `familyId` is set | A version number is used once per material. |
| `tenantId`, `familyId` | **Unique**, only when `current` is `yes` and `familyId` is set | Only one current version per material. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `eLearningCourseId` | [ELearningCourseModel](../ELearningCourse/README.md) |
| `courseOfferingId` | [CourseOfferingModel](../CourseOffering/README.md) |
| `courseTeachingPlanId` | [CourseTeachingPlanModel](../CourseTeachingPlan/README.md) |
| `audience.classGroupIds[]` | [StudentClassGroupModel](../StudentClassGroup/README.md) |
| `familyId` | [CourseLearningMaterialModel](../CourseLearningMaterial/README.md) |
| `previousVersionId` | [CourseLearningMaterialModel](../CourseLearningMaterial/README.md) |
| `publishedBy` | [UserModel](../User/README.md) |
| `teachingAssignmentId` | [TeachingAssignmentModel](../TeachingAssignment/README.md) |
| `copiedFromId` | [CourseLearningMaterialModel](../CourseLearningMaterial/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Ids without a `ref`** (`populate` does not work on these; the field tables say what each one identifies): `teachingPlanUnitId`.

**Pointed to by**

| Model | Field |
| --- | --- |
| [CourseLearningMaterialModel](../CourseLearningMaterial/README.md) | `familyId` |
| [CourseLearningMaterialModel](../CourseLearningMaterial/README.md) | `previousVersionId` |
| [CourseLearningMaterialModel](../CourseLearningMaterial/README.md) | `copiedFromId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Visible to a student only when `published`, `current: "yes"`, inside the dates, and the student is in the audience.
- Serve files through a route that checks access.
- The author's assignment needs `manageMaterials: "yes"`.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 08a elearning course and materials](../designs/BATCH_08A_ELEARNING_COURSE_AND_MATERIALS.md)
