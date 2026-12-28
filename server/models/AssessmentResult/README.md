# AssessmentResultModel

The total of one attempt: marks, penalty, whether marking is finished, and what the student may see.

## Who uses it and when

- **The marking service** calculates it.
- **The instructor** finalizes and releases it.
- **CourseResult** uses it when it counts.

## Example

```js
{ attemptId: abebeAttempt1, contribution: "marked", rawMarks: 17, latePenaltyMarks: 1, awardedMarks: 16, maximumMarks: 20,
  percentage: 80, pendingManualItems: 0, status: "final", counted: "yes", release: { marksReleasedAt: "2026-09-25T06:00Z" } }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `attemptId` | id of [AssessmentAttemptModel](../AssessmentAttempt/README.md) | yes |  | The attempt. |
| `assignmentId` | id of [StudentAssessmentAssignmentModel](../StudentAssessmentAssignment/README.md) |  |  | The student's assignment. |
| `assessmentId` | id of [AssessmentModel](../Assessment/README.md) |  |  | The assessment. |
| `assessmentVersionId` | id of [AssessmentVersionModel](../AssessmentVersion/README.md) |  |  | The version taken. |
| `studentId` | id of [StudentModel](../Student/README.md) |  |  | The student. |
| `studentCourseRegistrationId` | id of [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) |  |  | Their course registration. |
| `contribution` | `marked` \| `non_marked` | yes |  | Copied from the assessment: does it count for the grade? |
| `rawMarks` | number |  | `0` | Sum of the current marks. |
| `latePenaltyMarks` | number |  | `0` | Marks taken off for lateness. |
| `awardedMarks` | number |  | `0` | Marks after the penalty. |
| `maximumMarks` | number | yes |  | Most possible. The sum of the attempt items' marks. |
| `percentage` | number |  |  | `awardedMarks` as a percentage of `maximumMarks`. Rounded to 2 decimals, for display. |
| `pendingManualItems` | number |  | `0` | Answers still waiting to be marked by a person. |
| `status` | `provisional` \| `final` \| `voided` |  | `provisional` | See Lifecycle. |
| `counted` | `yes` \| `no` |  | `no` | Whether **this attempt** is the one used, when there are several. |
| `finalizedAt` | date |  |  | When marking was finished. |
| `finalizedBy` | id of [UserModel](../User/README.md) |  |  | Who finished it. |
| `overallFeedback` | Amharic + English text |  |  | Comment on the whole work. |
| `release` | object, see below |  |  | What the student has been shown, and since when. |
| `history[]` | list of objects, see below |  |  | Earlier totals. |

### `release`

What the student has been shown, and since when.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `marksReleasedAt` | date |  |  | Marks. |
| `feedbackReleasedAt` | date |  |  | Comments. |
| `correctAnswersReleasedAt` | date |  |  | Correct answers. |

### `history[]`

Earlier totals.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `rawMarks` | number |  |  | Marks before the penalty at that time. |
| `latePenaltyMarks` | number |  |  | Penalty at that time. |
| `awardedMarks` | number |  |  | Total at that time. |
| `resultStatus` | `provisional` \| `final` \| `voided` |  |  | Status at that time. |
| `changedAt` | date |  |  | When it changed. |
| `reason` | text |  |  | Why. |

## Lifecycle

| Status | Meaning |
| --- | --- |
| `provisional` | Marking not finished, or not confirmed |
| `final` | Confirmed; can be used for the course grade |
| `voided` | Does not count |

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `attemptId` | **Unique** | One result per attempt. |
| `tenantId`, `assessmentId`, `status` | Lookup | Results of an assessment. |
| `tenantId`, `studentCourseRegistrationId`, `contribution`, `counted` | Lookup | The results that make up a course grade. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `attemptId` | [AssessmentAttemptModel](../AssessmentAttempt/README.md) |
| `assignmentId` | [StudentAssessmentAssignmentModel](../StudentAssessmentAssignment/README.md) |
| `assessmentId` | [AssessmentModel](../Assessment/README.md) |
| `assessmentVersionId` | [AssessmentVersionModel](../AssessmentVersion/README.md) |
| `studentId` | [StudentModel](../Student/README.md) |
| `studentCourseRegistrationId` | [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) |
| `finalizedBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [CourseResultModel](../CourseResult/README.md) | `componentScores[].contributingResultIds[]` |
| [GradeChangeRequestModel](../GradeChangeRequest/README.md) | `disputedAssessmentResultIds[]` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- It cannot be `final` while `pendingManualItems` is above 0.
- To give an absent student 0, staff first create a submitted attempt. A result cannot exist without one.
- Calculate the course grade and minimum percentages from the marks, not from the rounded `percentage`.
- For the course grade, use only results that are `marked`, `final` and `counted: "yes"`.
- After a new attempt or mark, update `counted` on **all** attempts of the assignment.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 08c attempts grading and results](../designs/BATCH_08C_ATTEMPTS_GRADING_AND_RESULTS.md)
