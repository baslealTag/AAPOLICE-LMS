# AssessmentAttemptModel

**Purpose:** One attempt or submission of an assessment by a student.

## Example

Abebe's attempt 1 of Quiz 1 starts at 09:00 and must end by `deadlineAt` 09:30; his answers are StudentAssessmentResponses.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `assignmentId` | StudentAssessmentAssignmentModel |
| `assessmentId` | AssessmentModel |
| `assessmentVersionId` | AssessmentVersionModel |
| `studentId` | StudentModel |
| `studentCourseRegistrationId` | StudentCourseRegistrationModel |
| `items[].questionId` | QuestionModel |
| `voidedBy` | UserModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.)

### Embedded ids (no `ref`)

These ObjectId fields have no `ref`, so Mongoose `populate` does not work on them. Most hold the `_id` of an item inside another document's array (load that document and find the item by id). `CONFUSING_FIELDS.md` explains each one.

- `items[].slotId`
- `items[].optionOrder[]`

### Pointed to by

| Model | Field |
| --- | --- |
| StudentAssessmentResponseModel | `attemptId` |
| AssessmentGradingRecordModel | `attemptId` |
| AssessmentResultModel | `attemptId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
