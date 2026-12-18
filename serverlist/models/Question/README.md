# QuestionModel

**Purpose:** One revision of a question in a bank, with options, answer key and marks.

## Example

"What is the derivative of x²?" revision 2 in the MATH201 bank. An assessment version uses exactly revision 2.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `bankId` | QuestionBankModel |
| `familyId` | QuestionModel |
| `previousVersionId` | QuestionModel |
| `questionTypeId` | QuestionTypeModel |
| `courseIds[]` | CourseModel |
| `learningOutcomes[].courseVersionId` | CourseVersionModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Embedded ids (no `ref`)

These ObjectId fields have no `ref`, so Mongoose `populate` does not work on them. Most hold the `_id` of an item inside another document's array (load that document and find the item by id). `CONFUSING_FIELDS.md` explains each one.

- `answerKey.correctOptionIds[]`
- `answerKey.blankAnswers[].blankId`
- `learningOutcomes[].learningOutcomeId`

### Pointed to by

| Model | Field |
| --- | --- |
| QuestionModel | `familyId` |
| QuestionModel | `previousVersionId` |
| AssessmentVersionModel | `items[].questionId` |
| AssessmentAttemptModel | `items[].questionId` |
| StudentAssessmentResponseModel | `questionId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
