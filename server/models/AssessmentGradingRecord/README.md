# AssessmentGradingRecordModel

The marks given to one answer, by the system or a person. Marking again adds a new record, so the history of every mark is kept.

## Who uses it and when

- **The automatic marker** creates records for choice questions.
- **Instructors and graders** mark written answers.
- **AssessmentResult** adds up the current records.

## Example

| revision | awardedMarks | method | reason | current |
| --- | --- | --- | --- | --- |
| 1 | 1 of 5 | `manual` | | `no` |
| 2 | 3 of 5 | `manual` | "Second page was missed" | `yes` |

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `responseId` | id of [StudentAssessmentResponseModel](../StudentAssessmentResponse/README.md) | yes |  | The answer marked. |
| `attemptId` | id of [AssessmentAttemptModel](../AssessmentAttempt/README.md) | yes |  | The attempt, copied for searching. |
| `slotId` | id (no `ref`) | yes |  | Place on the paper, an item in the version's `sections[].items[]`. |
| `revision` | number |  | `1` | 1 for the first marking, then 2, 3 … |
| `current` | `yes` \| `no` |  | `yes` | `yes` for the one that counts. |
| `method` | `automatic` \| `manual` | yes |  | Marked by the system or a person. |
| `graderAdapter` | object, see below |  |  | Which program marked it. |
| `gradedBy` | id of [UserModel](../User/README.md) |  |  | Person who marked it. |
| `enteredBy` | id of [UserModel](../User/README.md) |  |  | Who typed the mark, when it was not `gradedBy`. Used for paper exams. |
| `teachingAssignmentId` | id of [TeachingAssignmentModel](../TeachingAssignment/README.md) |  |  | Assignment that allowed them to mark. |
| `rubricScores[]` | list of objects, see below |  |  | Marks for each criterion, when a marking guide is used. |
| `awardedMarks` | number |  |  | Marks given. |
| `maximumMarks` | number |  |  | Most possible. |
| `feedback` | Amharic + English text |  |  | Comment for the student. |
| `feedbackFilePaths[]` | list of: text |  |  | Files with comments, such as a marked copy. |
| `reason` | text |  |  | Why the mark was changed. Needed from revision 2. |
| `gradedAt` | date |  |  | When. |

### `graderAdapter`

Which program marked it. Only for automatic marking.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `code` | text |  |  | Name of the program part. |
| `version` | text |  |  | Its version. |

### `rubricScores[]`

Marks for each criterion, when a marking guide is used.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `criterionId` | id (no `ref`) |  |  | An item in the question's `rubric[]`. |
| `levelLabel` | text |  |  | Level chosen. |
| `marks` | number |  |  | Marks given. |

## Lifecycle

No status. A new revision becomes `current: "yes"` and the one before `current: "no"`, in one transaction, the old one first. Then recalculate AssessmentResult.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `responseId`, `revision` | **Unique** | Revision numbers do not repeat. |
| `tenantId`, `responseId` | **Unique**, only when `current` is `yes` | Only one current mark per answer. |
| `tenantId`, `attemptId`, `current` | Lookup | Current marks of an attempt. |
| `tenantId`, `gradedBy`, `gradedAt` | Lookup | Someone's marking work. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `responseId` | [StudentAssessmentResponseModel](../StudentAssessmentResponse/README.md) |
| `attemptId` | [AssessmentAttemptModel](../AssessmentAttempt/README.md) |
| `gradedBy` | [UserModel](../User/README.md) |
| `enteredBy` | [UserModel](../User/README.md) |
| `teachingAssignmentId` | [TeachingAssignmentModel](../TeachingAssignment/README.md) |

**Ids without a `ref`** (`populate` does not work on these; the field tables say what each one identifies): `slotId`, `rubricScores[].criterionId`.

No other model points to this one.

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- `awardedMarks` must be between 0 and `maximumMarks`, unless negative marking applies.
- `attemptId` and `slotId` must be the same as in the response.
- A mark always needs a response. To give 0 for a question the student never opened, first create an empty response for it.
- Manual markers need `grade: "yes"` in their TeachingAssignment.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 08c attempts grading and results](../designs/BATCH_08C_ATTEMPTS_GRADING_AND_RESULTS.md)
- [Plan for paper assessments](../designs/PAPER_ASSESSMENTS.md)
