# AssessmentResultModel

**Purpose:** The total marks for one attempt.

## Example

Abebe's Quiz 1 attempt 1: raw 17/20, no late penalty, `final`, and `counted: "yes"`.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `attemptId` | AssessmentAttemptModel |
| `assignmentId` | StudentAssessmentAssignmentModel |
| `assessmentId` | AssessmentModel |
| `assessmentVersionId` | AssessmentVersionModel |
| `studentId` | StudentModel |
| `studentCourseRegistrationId` | StudentCourseRegistrationModel |
| `finalizedBy` | UserModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.)

### Pointed to by

| Model | Field |
| --- | --- |
| CourseResultModel | `componentScores[].contributingResultIds[]` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
