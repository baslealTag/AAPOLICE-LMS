# QuestionModel

One version of one question: text, choices, marks, and the hidden answer key. Changing a published question creates a new version, so old exams always show what students really saw.

## Who uses it and when

- **Instructors** write questions in a bank.
- **AssessmentVersion** picks exact versions.
- **Marking code** reads the hidden answer key.

## Example

```js
{ bankId: math201Bank, familyId: q17v1, version: 2, type: "single_choice", questionLang: "en",
  stem: "What is the derivative of x²?",
  options: [ { _id: "A1", label: "x" }, { _id: "B2", label: "2x" } ],
  answerKey: { correctOptionIds: ["B2"] }, defaultMarks: 2, gradingMode: "automatic", status: "published" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `bankId` | id of [QuestionBankModel](../QuestionBank/README.md) |  |  | The bank. |
| `familyId` | id of [QuestionModel](../Question/README.md) |  |  | Groups the versions of one question. Every version stores the first version's `_id`; the first version stores its own. The controller must set it. See [CONFUSING_FIELDS.md](CONFUSING_FIELDS.md). |
| `version` | number |  | `1` | Version number, starting at 1. |
| `previousVersionId` | id of [QuestionModel](../Question/README.md) |  |  | The version before. |
| `type` | `single_choice` \| `multiple_choice` \| `true_false` \| `fill_blank` \| `short_answer` \| `essay` \| `workout` \| `description` | yes |  | Kind of question. See [Question types](#question-types). |
| `questionLang` | `en` \| `am` \| `or` \| `ti` \| `so` \| `af` | yes |  | The one language the question is written in: English, Amharic, Afaan Oromo, Tigrinya, Somali or Afar. All its texts are in this language. |
| `stem` | text | yes |  | The question text the student reads, without the answer choices. |
| `stemFilePaths[]` | list of: text |  |  | Optional pictures or files shown with the question, such as a diagram. Stores upload paths, not the files. |
| `options[]` | list of objects, see below |  |  | Choices, for choice questions. |
| `blanks[]` | list of objects, see below |  |  | Gaps, for fill-in questions. |
| `configuration` | object, see below |  |  | Settings for the question type. |
| `answerKey` | object, see below (hidden from queries by default) |  |  | The correct answers. |
| `rubric[]` | list of objects, see below (hidden from queries by default) |  |  | Marking guide for manual marking. |
| `explanation` | text |  |  | Worked solution. **Hidden** from normal queries. |
| `defaultMarks` | number |  |  | Suggested marks. The assessment decides the real number. |
| `scoring` | object, see below |  |  | How marks are counted. |
| `gradingMode` | `automatic` \| `manual` |  |  | Marked by the system or by a person. |
| `difficulty` | `easy` \| `medium` \| `hard` |  |  | Easy, medium or hard. |
| `tags[]` | list of: text (lowercased) |  |  | Free keywords. Stored in lowercase. |
| `courseIds[]` | list of: id of [CourseModel](../Course/README.md) |  |  | Courses it suits. |
| `learningOutcomes[]` | list of objects, see below |  |  | Learning outcomes it tests. |
| `status` | `draft` \| `published` \| `retired` |  | `draft` | `draft`, `published` or `retired`. |
| `publishedAt` | date |  |  | When it was published. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### Question types

The list and its rules are code, in [utils/questionTypes.js](../../utils/questionTypes.js). There is no separate model for them, because a new kind of question always needs new code to show and mark it.

| `type` | What the student gives | Marked by | Partial marks by the system |
| --- | --- | --- | --- |
| `single_choice` | one option | system | no |
| `multiple_choice` | one or more options | system | yes |
| `true_false` | true or false | system | no |
| `fill_blank` | text for each gap | system or person | yes |
| `short_answer` | short text | person | no |
| `essay` | long text | person | no |
| `workout` | text and files | person | no |
| `description` | nothing, it only shows instructions | nobody, it has no marks | no |

### `options[]`

Choices, for choice questions. Each has an `_id` that answers and the key store.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `label` | text | yes |  | Text of the choice. |
| `filePath` | text |  |  | Optional picture. |

### `blanks[]`

Gaps, for fill-in questions. Each has an `_id`.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `label` | text |  |  | Optional name of the gap. |

### `configuration`

Settings for the question type. Fill in only those that apply.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `minSelections` | number |  |  | Fewest choices a student must pick. |
| `maxSelections` | number |  |  | Most choices allowed. |
| `shuffleOptions` | `yes` \| `no` |  | `no` | Whether to mix the order of choices. |
| `maxWords` | number |  |  | Longest written answer. |
| `allowedMimeTypes[]` | list of: text |  |  | File types accepted. |
| `maxFiles` | number |  |  | Most files. |
| `maxFileSizeBytes` | number |  |  | Largest file, in bytes. |

### `answerKey`

The correct answers. **Hidden** from normal queries.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `correctOptionIds[]` | list of: id (no `ref`) |  |  | Correct items of `options[]`. |
| `correctBoolean` | true/false |  |  | Correct answer to true/false. |
| `blankAnswers[]` | list of objects, see below |  |  | Accepted answers for each gap. |

### `answerKey.blankAnswers[]`

Accepted answers for each gap.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `blankId` | id (no `ref`) |  |  | The gap, an item in `blanks[]`. |
| `acceptedValues[]` | list of: text |  |  | All spellings accepted. |
| `caseSensitive` | `yes` \| `no` |  | `no` | Whether capitals matter. |
| `numericTolerance` | number |  |  | Allowed difference for numbers. 0.1 accepts 2.4 to 2.6 for 2.5. |

### `rubric[]`

Marking guide for manual marking. **Hidden** from normal queries. Each criterion has an `_id`.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `criterion` | text | yes |  | What is judged. |
| `maxMarks` | number |  |  | Most marks for it. |
| `levels[]` | list of objects, see below |  |  | Levels of quality. |

### `rubric[].levels[]`

Levels of quality.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `label` | text |  |  | Name, such as Good. |
| `marks` | number |  |  | Marks for this level. |
| `description` | text |  |  | What it looks like. |

### `scoring`

How marks are counted.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `partialCredit` | `none` \| `proportional` |  | `none` | `proportional` gives part of the marks for a partly correct answer. |
| `negativeMarksPerWrong` | number |  | `0` | Marks taken off for each wrong choice. |

### `learningOutcomes[]`

Learning outcomes it tests.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `courseVersionId` | id of [CourseVersionModel](../CourseVersion/README.md) |  |  | The course version. |
| `learningOutcomeId` | id (no `ref`) |  |  | An item in that version's `learningOutcomes[]`. |

## Lifecycle

`draft` → `published` → `retired`. A published version is frozen. An edit creates `version + 1` with the same `familyId`. Assessments that used the old version keep it.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `familyId`, `version` | **Unique**, only when `familyId` is set | A version number is used once per question. |
| `tenantId`, `bankId`, `status`, `type` | Lookup | Questions of a kind in a bank. |
| `tenantId`, `bankId`, `tags` | Lookup | Questions in a bank by keyword. |
| `tenantId`, `courseIds`, `status` | Lookup | Questions for a course. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `bankId` | [QuestionBankModel](../QuestionBank/README.md) |
| `familyId` | [QuestionModel](../Question/README.md) |
| `previousVersionId` | [QuestionModel](../Question/README.md) |
| `courseIds[]` | [CourseModel](../Course/README.md) |
| `learningOutcomes[].courseVersionId` | [CourseVersionModel](../CourseVersion/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Ids without a `ref`** (`populate` does not work on these; the field tables say what each one identifies): `answerKey.correctOptionIds[]`, `answerKey.blankAnswers[].blankId`, `learningOutcomes[].learningOutcomeId`.

**Pointed to by**

| Model | Field |
| --- | --- |
| [QuestionModel](../Question/README.md) | `familyId` |
| [QuestionModel](../Question/README.md) | `previousVersionId` |
| [AssessmentVersionModel](../AssessmentVersion/README.md) | `items[].questionId` |
| [AssessmentAttemptModel](../AssessmentAttempt/README.md) | `items[].questionId` |
| [StudentAssessmentResponseModel](../StudentAssessmentResponse/README.md) | `questionId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Every version of a question keeps the `questionLang` of the first one.
- `gradingMode`, `options`, `blanks` and `answerKey` must fit the `type`, following `utils/questionTypes.js`.
- Never send `answerKey`, `rubric` or `explanation` to a student, unless the assessment's visibility settings release them.
- Every correct option must exist in `options`.
- `single_choice` needs exactly one correct option.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 08b question banks and assessments](../designs/BATCH_08B_QUESTION_BANKS_AND_ASSESSMENTS.md)
