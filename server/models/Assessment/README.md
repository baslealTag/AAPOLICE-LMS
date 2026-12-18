# AssessmentModel

**Purpose:** The stable identity of one quiz, test, exam or assignment in an e-learning course.

## Example

"Quiz 1" of MATH201 A counts in the Quizzes component; its live setup is `currentVersionId` → AssessmentVersion v1.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `eLearningCourseId` | ELearningCourseModel |
| `courseOfferingId` | CourseOfferingModel |
| `assessmentSchemeVersionId` | AssessmentSchemeVersionModel |
| `courseTeachingPlanId` | CourseTeachingPlanModel |
| `currentVersionId` | AssessmentVersionModel |
| `teachingAssignmentId` | TeachingAssignmentModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Embedded ids (no `ref`)

These ObjectId fields have no `ref`, so Mongoose `populate` does not work on them. Most hold the `_id` of an item inside another document's array (load that document and find the item by id). `CONFUSING_FIELDS.md` explains each one.

- `schemeComponentId`
- `teachingPlanUnitId`

### Pointed to by

| Model | Field |
| --- | --- |
| AssessmentVersionModel | `assessmentId` |
| StudentAssessmentAssignmentModel | `assessmentId` |
| AssessmentAttemptModel | `assessmentId` |
| AssessmentResultModel | `assessmentId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
