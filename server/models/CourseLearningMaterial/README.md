# CourseLearningMaterialModel

**Purpose:** One learning resource (file, link, note, video) in an e-learning course, with versions.

## Example

"Lecture 3 slides" v2 in MATH201 A, for unit 3, available from Sep 20.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `eLearningCourseId` | ELearningCourseModel |
| `courseOfferingId` | CourseOfferingModel |
| `courseTeachingPlanId` | CourseTeachingPlanModel |
| `audience.classGroupIds[]` | StudentClassGroupModel |
| `familyId` | CourseLearningMaterialModel |
| `previousVersionId` | CourseLearningMaterialModel |
| `publishedBy` | UserModel |
| `teachingAssignmentId` | TeachingAssignmentModel |
| `copiedFromId` | CourseLearningMaterialModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Embedded ids (no `ref`)

These ObjectId fields have no `ref`, so Mongoose `populate` does not work on them. Most hold the `_id` of an item inside another document's array (load that document and find the item by id). `CONFUSING_FIELDS.md` explains each one.

- `teachingPlanUnitId`

### Pointed to by

| Model | Field |
| --- | --- |
| CourseLearningMaterialModel | `familyId` |
| CourseLearningMaterialModel | `previousVersionId` |
| CourseLearningMaterialModel | `copiedFromId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
