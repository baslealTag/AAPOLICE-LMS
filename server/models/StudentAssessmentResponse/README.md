# StudentAssessmentResponseModel

**Purpose:** The answer to one item in one attempt.

## Example

For slot 3 of attempt 1 Abebe selected option B (`selectedOptionIds`).

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `attemptId` | AssessmentAttemptModel |
| `questionId` | QuestionModel |
| `studentId` | StudentModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.)

### Embedded ids (no `ref`)

These ObjectId fields have no `ref`, so Mongoose `populate` does not work on them. Most hold the `_id` of an item inside another document's array (load that document and find the item by id). `CONFUSING_FIELDS.md` explains each one.

- `slotId`
- `selectedOptionIds[]`
- `blankValues[].blankId`

### Pointed to by

| Model | Field |
| --- | --- |
| AssessmentGradingRecordModel | `responseId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
