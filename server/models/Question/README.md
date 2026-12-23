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
| `type` | `single_choice` \| `multiple_choice` \| `true_false` \| `fill_blank` \| `matching` \| `ordering` \| `ordering_choice` \| `short_answer` \| `essay` \| `workout` \| `description` | yes |  | Kind of question. See [Question types](#question-types). |
| `questionLang` | `en` \| `am` \| `or` \| `ti` \| `so` \| `af` | yes |  | The one language the question is written in: English, Amharic, Afaan Oromo, Tigrinya, Somali or Afar. All its texts are in this language. |
| `answerMethod` | `system` \| `paper` |  | `system` | Where the student answers: on screen, or by hand on an answer sheet. The teacher's default, which a hybrid assessment can change for each item. |
| `stem` | text | yes |  | The question text the student reads, without the answer choices. |
| `stemFilePaths[]` | list of: text |  |  | Optional pictures or files shown with the question, such as a diagram. Stores upload paths, not the files. |
| `options[]` | list of objects, see below |  |  | Choices, for choice questions. For `matching`, the answers in the right column. |
| `blanks[]` | list of objects, see below |  |  | Gaps, for fill-in questions. |
| `lines[]` | list of objects, see below |  |  | Lines or paragraphs to put in order, for `ordering` and `ordering_choice`. |
| `prompts[]` | list of objects, see below |  |  | Left column, for `matching`. |
| `configuration` | object, see below |  |  | Settings for the question type. |
| `answerKey` | object, see below (hidden from queries by default) |  |  | The correct answers. |
| `rubric[]` | list of objects, see below (hidden from queries by default) |  |  | Marking guide for manual marking. |
| `explanation` | text |  |  | Worked solution. **Hidden** from normal queries. |
| `defaultMarks` | number |  |  | Suggested marks. The assessment decides the real number. Not used when the question comes from a pool. |
| `scoring` | object, see below |  |  | How marks are counted. |
| `gradingMode` | `automatic` \| `manual` |  |  | Marked by the system or by a person. |
| `difficulty` | `very_easy` \| `easy` \| `medium` \| `hard` \| `very_hard` |  |  | How hard it is. Needed before the question can be used in a pool. |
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
| `matching` | one answer for each prompt | system | yes, by correct pairs |
| `ordering` | lines or paragraphs moved into order | system | yes, by correct neighbours |
| `ordering_choice` | one option, such as 2, 4, 1, 3 | system | no |
| `short_answer` | short text | person | no |
| `essay` | long text | person | no |
| `workout` | text and files | person | no |
| `description` | nothing, it only shows instructions | nobody, it has no marks | no |

**Which fields each type uses.** Leave the others empty.

| `type` | What the student sees, besides `stem` | Right answer, in `answerKey` |
| --- | --- | --- |
| `single_choice`, `multiple_choice` | `options` | `correctOptionIds` |
| `true_false` | nothing more | `correctBoolean` |
| `fill_blank` | `blanks` | `blankAnswers`, or empty when a person marks it |
| `matching` | `prompts` on the left, `options` on the right | `matches` |
| `ordering` | `lines` | `acceptedOrders` |
| `ordering_choice` | `lines`, and `options` with a `sequence` | `correctOptionIds` |
| `short_answer`, `essay`, `workout` | nothing more | none, a person marks it with `rubric` |
| `description` | nothing more | none |

Checks before publishing and marking for `matching`, `ordering` and `ordering_choice` are in [services/Assessment/matchingAndOrdering.js](../../services/Assessment/matchingAndOrdering.js). No controller uses them yet. For the reasons behind each rule, see the [plan](../designs/MATCHING_AND_ORDERING_QUESTIONS.md).

A `matching` question, where the student picks a word type for each word:

```js
{ type: "matching", questionLang: "en", stem: "Match each word with its type.",
  prompts: [ { _id: "P1", label: "run" }, { _id: "P2", label: "table" } ],
  options: [ { _id: "O1", label: "adverb" }, { _id: "O2", label: "noun" }, { _id: "O3", label: "verb" } ],
  answerKey: { matches: [ { promptId: "P1", optionId: "O3" }, { promptId: "P2", optionId: "O2" } ] },
  scoring: { partialCredit: "proportional" }, gradingMode: "automatic" }
```

An `ordering_choice` question. For `ordering`, leave out `options` and set `answerKey: { acceptedOrders: [ { lineIds: ["L2", "L3", "L1"] } ] }`:

```js
{ type: "ordering_choice", questionLang: "en", stem: "Choose the right order.",
  lines: [ { _id: "L1", label: "She missed the bus." }, { _id: "L2", label: "Hana woke up late." }, { _id: "L3", label: "She ran to the stop." } ],
  options: [ { _id: "O1", label: "1, 3, 2", sequence: ["L1", "L3", "L2"] }, { _id: "O2", label: "2, 3, 1", sequence: ["L2", "L3", "L1"] } ],
  answerKey: { correctOptionIds: ["O2"] }, gradingMode: "automatic" }
```

### `options[]`

Choices, for choice questions, and the answers of a `matching` question. Each has an `_id` that answers and the key store.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `label` | text | yes |  | Text of the choice. |
| `filePath` | text |  |  | Optional picture. |
| `sequence[]` | list of: id (no `ref`) |  |  | For `ordering_choice` only: items of `lines[]` from first to last. The server writes the `label`, such as "2, 4, 1, 3", from it. |

### `blanks[]`

Gaps, for fill-in questions. Each has an `_id`.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `label` | text |  |  | Optional name of the gap. |

### `lines[]`

Lines or paragraphs to put in order. Each has an `_id`. A label can hold several lines of text.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `label` | text | yes |  | The line or paragraph. |
| `filePath` | text |  |  | Optional picture. |

### `prompts[]`

Left column of a `matching` question. Each has an `_id`.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `label` | text | yes |  | What needs an answer. |
| `filePath` | text |  |  | Optional picture. |

### `configuration`

Settings for the question type. Fill in only those that apply. An empty maximum means no limit.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `minSelections` | whole number, 0 or more |  |  | Fewest choices a student must pick. |
| `maxSelections` | whole number, 1 or more |  |  | Most choices allowed. |
| `shuffleOptions` | `yes` \| `no` |  | `yes` | Whether the choices **may** be mixed. The assessment must also say `yes`. Use `no` for a question with "All of the above". |
| `allowOptionReuse` | `yes` \| `no` |  | `no` | For `matching`: whether one answer may be used for several prompts. |
| `maxWords` | whole number, 1 or more |  |  | Longest written answer. |
| `allowedMimeTypes[]` | list of: text |  |  | File types accepted. |
| `maxFiles` | whole number, 1 or more |  |  | Most files. |
| `maxFileSizeBytes` | whole number, 1 or more |  |  | Largest file, in bytes. |

### `answerKey`

The correct answers. **Hidden** from normal queries.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `correctOptionIds[]` | list of: id (no `ref`) |  |  | Correct items of `options[]`. |
| `correctBoolean` | true/false |  |  | Correct answer to true/false. |
| `blankAnswers[]` | list of objects, see below |  |  | Accepted answers for each gap. |
| `matches[]` | list of objects, see below |  |  | For `matching`: the right answer for each prompt. |
| `acceptedOrders[]` | list of objects, see below |  |  | For `ordering`: every order that is right. |

### `answerKey.blankAnswers[]`

Accepted answers for each gap.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `blankId` | id (no `ref`) |  |  | The gap, an item in `blanks[]`. |
| `acceptedValues[]` | list of: text |  |  | All spellings accepted. |
| `caseSensitive` | `yes` \| `no` |  | `no` | Whether capitals matter. |
| `numericTolerance` | number, 0 or more |  |  | Allowed difference for numbers. 0.1 accepts 2.4 to 2.6 for 2.5. |

### `answerKey.matches[]`

The right answer for each prompt.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `promptId` | id (no `ref`) |  |  | An item in `prompts[]`. |
| `optionId` | id (no `ref`) |  |  | An item in `options[]`. |

### `answerKey.acceptedOrders[]`

One right order. Some paragraphs have more than one.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `lineIds[]` | list of: id (no `ref`) |  |  | Every item of `lines[]` once, from first to last. |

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

**Ids without a `ref`** (`populate` does not work on these; the field tables say what each one identifies): `options[].sequence[]`, `answerKey.correctOptionIds[]`, `answerKey.blankAnswers[].blankId`, `answerKey.matches[].promptId`, `answerKey.matches[].optionId`, `answerKey.acceptedOrders[].lineIds[]`, `learningOutcomes[].learningOutcomeId`.

**Pointed to by**

| Model | Field |
| --- | --- |
| [QuestionModel](../Question/README.md) | `familyId` |
| [QuestionModel](../Question/README.md) | `previousVersionId` |
| [AssessmentVersionModel](../AssessmentVersion/README.md) | `items[].questionId` |
| [AssessmentVersionModel](../AssessmentVersion/README.md) | `items[].pool.questionIds[]` |
| [AssessmentAttemptModel](../AssessmentAttempt/README.md) | `items[].questionId` |
| [StudentAssessmentResponseModel](../StudentAssessmentResponse/README.md) | `questionId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Every version of a question keeps the `questionLang` of the first one.
- An answer on paper is always marked by a person, even for a type that the system marks. Set this on the assessment item, not here.
- `gradingMode`, `options`, `blanks`, `lines`, `prompts` and `answerKey` must fit the `type`, following `utils/questionTypes.js`.
- Never send `answerKey`, `rubric` or `explanation` to a student, unless the assessment's visibility settings release them.
- The person who writes a question must choose its `difficulty`. Without it, no pool finds the question.
- `minSelections` is not above `maxSelections`, and neither is above the number of `options`.
- Every correct option must exist in `options`.
- Mongoose checks the allowed numbers on `save()`. An update such as `findByIdAndUpdate` checks them only with `runValidators: true`.
- `single_choice` needs exactly one correct option.
- `matching`, `ordering` and `ordering_choice`: publish only when `publishErrors(question)` returns an empty list.
- New `matching` and `ordering` questions get `scoring.partialCredit: "proportional"`, because the model default is `none`.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 08b question banks and assessments](../designs/BATCH_08B_QUESTION_BANKS_AND_ASSESSMENTS.md)
- [Plan for matching and ordering questions](../designs/MATCHING_AND_ORDERING_QUESTIONS.md)
- [Plan for exam randomization](../designs/EXAM_RANDOMIZATION.md)
