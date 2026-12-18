# StudentAssessmentAssignmentModel

**Purpose:** Gives one assessment version to one student, with personal overrides.

## Example

Abebe gets Quiz 1 v1 with 10 extra minutes (`overrides.extraMinutes`).

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `assessmentId` | AssessmentModel |
| `assessmentVersionId` | AssessmentVersionModel |
| `studentId` | StudentModel |
| `studentCourseRegistrationId` | StudentCourseRegistrationModel |
| `courseOfferingId` | CourseOfferingModel |
| `classGroupId` | StudentClassGroupModel |
| `overrides.approvedBy` | UserModel |
| `assignedBy` | UserModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.)

### Pointed to by

| Model | Field |
| --- | --- |
| AssessmentAttemptModel | `assignmentId` |
| AssessmentResultModel | `assignmentId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
