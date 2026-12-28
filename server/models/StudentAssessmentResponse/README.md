# StudentAssessmentResponseModel

A student's answer to one question in one attempt.

## Who uses it and when

- **The student** writes it; it is saved automatically.
- **Marking** reads it.

## Example

```js
{ attemptId: abebeAttempt1, slotId: slot1, questionId: q17v2, studentId: abebeStudent,
  answerMethod: "system", selectedOptionIds: ["B2"], saveSequence: 4, status: "submitted" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `attemptId` | id of [AssessmentAttemptModel](../AssessmentAttempt/README.md) | yes |  | The attempt. |
| `slotId` | id (no `ref`) | yes |  | Place on the paper, an item in the version's `sections[].items[]`. |
| `questionId` | id of [QuestionModel](../Question/README.md) |  |  | Question answered. Empty for a task. |
| `studentId` | id of [StudentModel](../Student/README.md) |  |  | The student, copied for searching. |
| `answerMethod` | `system` \| `paper` | yes |  | How this answer was given. `paper` = it is on the answer sheet, so the answer fields are empty. No default: the service sets it. |
| `selectedOptionIds[]` | list of: id (no `ref`) |  |  | Chosen items of the question's `options[]`. |
| `booleanValue` | true/false |  |  | Answer to true/false. |
| `numericValue` | number |  |  | Answer to a `numerical` question, without the unit. |
| `textValue` | text |  |  | Written answer. |
| `blankValues[]` | list of objects, see below |  |  | Answers to gaps. |
| `matchValues[]` | list of objects, see below |  |  | Answers to a `matching` question. |
| `orderedLineIds[]` | list of: id (no `ref`) |  |  | Answer to an `ordering` question: every item of the question's `lines[]`, from first to last. Empty until the student moves a line. |
| `filePaths[]` | list of: text |  |  | Paths of private uploaded files. |
| `wordCount` | number |  |  | Number of words. |
| `saveSequence` | number |  | `0` | Goes up with every save. |
| `status` | `draft` \| `submitted` |  | `draft` | `draft` while working, `submitted` after handing in. |
| `savedAt` | date |  |  | Last save. |
| `submittedAt` | date |  |  | When it was handed in. |

### `blankValues[]`

Answers to gaps.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `blankId` | id (no `ref`) |  |  | The gap, an item in the question's `blanks[]`. |
| `value` | text |  |  | What the student wrote. |

### `matchValues[]`

Answers to a matching question. Left items without an answer are left out.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `leftId` | id (no `ref`) |  |  | An item in the question's `matchingLeft[]`. |
| `rightId` | id (no `ref`) |  |  | The answer picked, an item in the question's `matchingRight[]`. |

## Lifecycle

`draft` → `submitted`, together with the attempt. After that it cannot be changed.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `attemptId`, `slotId`, `questionId` | **Unique** | One answer per question in each place. A pool can put several questions in one place. |
| `tenantId`, `questionId` | Lookup | All answers to a question, to study how hard it is. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `attemptId` | [AssessmentAttemptModel](../AssessmentAttempt/README.md) |
| `questionId` | [QuestionModel](../Question/README.md) |
| `studentId` | [StudentModel](../Student/README.md) |

**Ids without a `ref`** (`populate` does not work on these; the field tables say what each one identifies): `slotId`, `selectedOptionIds[]`, `blankValues[].blankId`, `matchValues[].leftId`, `matchValues[].rightId`, `orderedLineIds[]`.

**Pointed to by**

| Model | Field |
| --- | --- |
| [AssessmentGradingRecordModel](../AssessmentGradingRecord/README.md) | `responseId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Accept changes only while the attempt is `in_progress` and before its `deadlineAt`.
- The student cannot save an answer to an item on paper. In a `hybrid` exam the screen only says "Answer on your answer sheet".
- Automatic marking must skip `answerMethod: "paper"`. Otherwise every answer on paper would get 0.
- Check uploaded files with `fileErrors` from [services/Assessment/questionMarking.js](../../services/Assessment/questionMarking.js) before saving their paths in `filePaths`.
- Set `answerMethod` from the attempt's `deliveryMode`: `online` gives `system` and `paper` gives `paper`. For `hybrid`, copy it from the version item.
- An update with `upsert` skips the required checks. When autosave creates an answer that way, put `attemptId`, `slotId` and `answerMethod` in `$setOnInsert`.
- Fill only the field that suits the question's `responseShape`.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 08c attempts grading and results](../designs/BATCH_08C_ATTEMPTS_GRADING_AND_RESULTS.md)
- [Plan for matching and ordering questions](../designs/MATCHING_AND_ORDERING_QUESTIONS.md)
- [Plan for paper assessments](../designs/PAPER_ASSESSMENTS.md)
