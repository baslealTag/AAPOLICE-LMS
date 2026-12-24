# AssessmentAttemptModel

One student's try at an assessment: the exact paper they got, when they started, when they must finish, and how it ended.

## Who uses it and when

- **The student** starts and submits it.
- **The system** hands it in when time is up.
- **Staff** can void it, for example after cheating.

## Example

```js
{ assignmentId: abebeQuiz1, attemptNumber: 1, startedAt: "2026-09-20T06:00Z", deadlineAt: "2026-09-20T06:30Z",
  items: [ { slotId: slot1, questionId: q17v2, sequence: 1, optionOrder: ["B2", "A1"], marks: 2 } ],
  effectiveRules: { timeLimitMinutes: 20, extraMinutes: 10 }, status: "submitted", submittedAt: "2026-09-20T06:21Z" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `assignmentId` | id of [StudentAssessmentAssignmentModel](../StudentAssessmentAssignment/README.md) |  |  | The student's assignment. |
| `assessmentId` | id of [AssessmentModel](../Assessment/README.md) |  |  | The assessment. |
| `assessmentVersionId` | id of [AssessmentVersionModel](../AssessmentVersion/README.md) |  |  | The version taken. |
| `studentId` | id of [StudentModel](../Student/README.md) |  |  | The student. |
| `studentCourseRegistrationId` | id of [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) |  |  | Their course registration. |
| `attemptNumber` | number |  | `1` | 1, 2, 3 … |
| `deliveryMode` | `online` \| `paper` \| `hybrid` |  | `online` | Copied from the version. |
| `paper` | object, see below |  |  | Details of the answer sheet. Only for `paper` and `hybrid`. |
| `items[]` | list of objects, see below |  |  | The paper this student got, fixed at the start. |
| `effectiveRules` | object, see below |  |  | Rules for this attempt: the version's plus the student's own. |
| `startedAt` | date |  |  | Start, by the server's clock. |
| `deadlineAt` | date |  |  | When this attempt must end. Calculated by the server. |
| `submittedAt` | date |  |  | When it was handed in. |
| `minutesLate` | number |  | `0` | Minutes after the due time. |
| `status` | `in_progress` \| `submitted` \| `auto_submitted` \| `abandoned` \| `voided` |  | `in_progress` | See Lifecycle. |
| `submissionKey` | text |  |  | Key from the browser that stops a double click from handing in twice. |
| `lastSavedAt` | date |  |  | Last automatic save. |
| `clientAudit` | object, see below |  |  | Technical details, for investigating problems. |
| `voidedReason` | Amharic + English text |  |  | Why it was made invalid. |
| `voidedBy` | id of [UserModel](../User/README.md) |  |  | Who made it invalid. |

### `paper`

Details of the answer sheet. Missing for online attempts.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `scriptNumber` | text |  |  | Number on the answer sheet, if the university uses one. |
| `scanFilePaths[]` | list of: text |  |  | Paths of private scans of the whole answer sheet. |

### `items[]`

The paper this student got, fixed at the start.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `slotId` | id (no `ref`) |  |  | Place on the paper, an item in the version's `sections[].items[]`. |
| `questionId` | id of [QuestionModel](../Question/README.md) |  |  | Exact question shown. Empty for a task. |
| `sequence` | number |  |  | Position shown. |
| `optionOrder[]` | list of: id (no `ref`) |  |  | Order of the choices shown, by option `_id`. For a `matching` question, the order of `matchingRight`. |
| `lineOrder[]` | list of: id (no `ref`) |  |  | For `ordering`: the mixed order this student saw at the start, by line `_id`. |
| `marks` | number |  |  | Marks for the question. |
| `gradingMode` | `automatic` \| `manual` |  |  | Who marks the answer. Copied from the version, or from the question when it came from a pool. |

### `effectiveRules`

Rules for this attempt: the version's plus the student's own.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `dueAt` | date |  |  | Deadline. |
| `timeLimitMinutes` | number |  |  | Time limit. |
| `extraMinutes` | number |  |  | Extra time. |
| `lateAllowed` | `yes` \| `no` |  |  | Whether late work is accepted. |
| `lateAcceptUntil` | date |  |  | Last moment for late work. |
| `penaltyPercentPerDay` | number |  |  | Penalty per day. |
| `maxPenaltyPercent` | number |  |  | Largest penalty. |

### `clientAudit`

Technical details, for investigating problems.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `startIp` | text |  |  | Network address at the start. |
| `startUserAgent` | text |  |  | Browser at the start. |
| `submitIp` | text |  |  | Network address when handing in. |
| `submitUserAgent` | text |  |  | Browser when handing in. |

## Lifecycle

| Status | Meaning |
| --- | --- |
| `in_progress` | Student is working |
| `submitted` | Handed in by the student |
| `auto_submitted` | Handed in by the system when time ran out |
| `abandoned` | Started but never handed in |
| `voided` | Made invalid by staff |

Ended attempts never go back to `in_progress`.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `assignmentId`, `attemptNumber` | **Unique** | Attempt numbers do not repeat. |
| `tenantId`, `assignmentId` | **Unique**, only when `status` is `in_progress` | Only one attempt in progress at a time. |
| `tenantId`, `submissionKey` | **Unique**, only when `submissionKey` is set | The same submission is stored once. |
| `tenantId`, `assessmentVersionId`, `status` | Lookup | All attempts at a version. |
| `tenantId`, `status`, `deadlineAt` | Lookup | Attempts whose time is up. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `assignmentId` | [StudentAssessmentAssignmentModel](../StudentAssessmentAssignment/README.md) |
| `assessmentId` | [AssessmentModel](../Assessment/README.md) |
| `assessmentVersionId` | [AssessmentVersionModel](../AssessmentVersion/README.md) |
| `studentId` | [StudentModel](../Student/README.md) |
| `studentCourseRegistrationId` | [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) |
| `items[].questionId` | [QuestionModel](../Question/README.md) |
| `voidedBy` | [UserModel](../User/README.md) |

**Ids without a `ref`** (`populate` does not work on these; the field tables say what each one identifies): `items[].slotId`, `items[].optionOrder[]`, `items[].lineOrder[]`.

**Pointed to by**

| Model | Field |
| --- | --- |
| [StudentAssessmentResponseModel](../StudentAssessmentResponse/README.md) | `attemptId` |
| [AssessmentGradingRecordModel](../AssessmentGradingRecord/README.md) | `attemptId` |
| [AssessmentResultModel](../AssessmentResult/README.md) | `attemptId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Use the server's clock. Coming back after losing the connection does not restart the time.
- A `paper` attempt is created by staff for each student who came, with `status: "submitted"`. Never create one for an absent student.
- A `hybrid` attempt is started by the student. When it is submitted, add an empty response with `answerMethod: "paper"` for each item on paper. If a student did only the paper part, staff create the attempt.
- Create the attempts and marks of a large class student by student, not in one transaction. If it stops halfway, running it again must skip the students already done.
- Warn when two attempts at the same version have the same `paper.scriptNumber`, because marks may go to the wrong student.
- To show the questions under their sections, use `attemptSections` from the same file.
- Build `items` once, at the start, with `buildAttemptItems` from [services/Assessment/examBuilder.js](../../services/Assessment/examBuilder.js). If the student presses Start twice, the unique index refuses the second attempt; return the first one.
- Lock the answers in the same transaction as the submission.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 08c attempts grading and results](../designs/BATCH_08C_ATTEMPTS_GRADING_AND_RESULTS.md)
- [Plan for matching and ordering questions](../designs/MATCHING_AND_ORDERING_QUESTIONS.md)
- [Plan for paper assessments](../designs/PAPER_ASSESSMENTS.md)
- [Plan for exam randomization](../designs/EXAM_RANDOMIZATION.md)
