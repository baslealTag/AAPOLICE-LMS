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
| `bankId` | id of [QuestionBankModel](../QuestionBank/README.md) |  |  | The bank. A teacher's own questions go in their private bank. |
| `familyId` | id of [QuestionModel](../Question/README.md) |  |  | Groups the versions of one question. Every version stores the first version's `_id`; the first version stores its own. The controller must set it. See [CONFUSING_FIELDS.md](CONFUSING_FIELDS.md). |
| `version` | number |  | `1` | Version number, starting at 1. |
| `previousVersionId` | id of [QuestionModel](../Question/README.md) |  |  | The version before. |
| `type` | one of the [question types](#question-types) | yes |  | Kind of question. |
| `questionLang` | `en` \| `am` \| `or` \| `ti` \| `so` \| `af` | yes |  | The one language the question is written in: English, Amharic, Afaan Oromo, Tigrinya, Somali or Afar. All its texts are in this language. |
| `answerMethod` | `system` \| `paper` |  | `system` | Where the student answers: on screen, or by hand on an answer sheet. The teacher's default, which a hybrid assessment can change for each item. |
| `stem` | text | yes |  | The question text the student reads, without the answer choices. |
| `stemFilePaths[]` | list of: text |  |  | Optional pictures or files shown with the question, such as a diagram. Stores upload paths, not the files. |
| `options[]` | list of objects, see below |  |  | Choices, for choice questions. |
| `blanks[]` | list of objects, see below |  |  | Gaps, for fill-in questions. |
| `lines[]` | list of objects, see below |  |  | Lines or paragraphs to put in order, for `ordering` and `ordering_choice`. |
| `matchingLeft[]` | list of objects, see below |  |  | Left column, for `matching`. |
| `matchingRight[]` | list of objects, see below |  |  | Right column, for `matching`. It can have extra items. |
| `configuration` | object, see below |  |  | Settings for the question type. |
| `answerKey` | object, see below (hidden from queries by default) |  |  | The correct answers. |
| `referenceAnswer` | object, see below (hidden from queries by default) |  |  | A model answer for the examiner. **Never** sent to a student. |
| `rubric[]` | list of objects, see below (hidden from queries by default) |  |  | Marking guide for manual marking. |
| `explanation` | text |  |  | Worked solution. **Hidden** from normal queries. |
| `defaultMarks` | number |  |  | Suggested marks. The assessment decides the real number. Not used when the question comes from a pool. |
| `scoring` | object, see below |  |  | How marks are counted. |
| `gradingMode` | `automatic` \| `manual` |  | from the `type` | Marked by the system or by a person. The teacher chooses only when the type allows both. |
| `difficulty` | `very_easy` \| `easy` \| `medium` \| `hard` \| `very_hard` |  |  | How hard it is. Needed before the question can be used in a pool. |
| `tags[]` | list of: text (lowercased) |  |  | Free keywords. Stored in lowercase. |
| `courseIds[]` | list of: id of [CourseModel](../Course/README.md) |  |  | Courses it suits. |
| `learningOutcomes[]` | list of objects, see below |  |  | Learning outcomes it tests. |
| `status` | `draft` \| `published` \| `retired` |  | `draft` | `draft`, `published` or `retired`. |
| `publishedAt` | date |  |  | When it was published. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### Question types

The list and its rules are code, in [utils/questionTypes.js](../../utils/questionTypes.js). There is no separate model for them, because a new kind of question always needs new code to show and mark it.

| `type` | Marked by | Student sees, besides `stem` | Right answer, in `answerKey` | Student's answer, in the response |
| --- | --- | --- | --- | --- |
| `single_choice` | system | `options` | `correctOptionIds` | `selectedOptionIds` |
| `multiple_choice` | system | `options` | `correctOptionIds` | `selectedOptionIds` |
| `true_false` | system |  | `correctBoolean` | `booleanValue` |
| `fill_blank` | system or person | `blanks` | `blankAnswers` | `blankValues` |
| `numerical` | system | the unit, from `configuration.unit` | `numericalAnswer` | `numericValue` |
| `matching` | system | `matchingLeft` and `matchingRight` | `correctPairs` | `matchValues` |
| `ordering` | system | `lines` | `acceptedOrders` | `orderedLineIds` |
| `ordering_choice` | system | `lines`, and `options` with a `sequence` | `correctOptionIds` | `selectedOptionIds` |
| `short_answer` | person |  | none | `textValue` |
| `essay` | person |  | none | `textValue` |
| `file_submission` | person |  | none | `filePaths` |
| `workout` | person |  | none | `textValue` and `filePaths` |
| `description` | nobody, it has no marks |  | none | none |

Leave the fields a type does not use empty. For the types that a person marks, `referenceAnswer` and `rubric` help the examiner.

`file_submission` needs `configuration.allowedMimeTypes`. `maxFiles` and `maxFileSizeBytes` are optional limits. The files the student uploads are in the response, never in the question.

**How the system calculates marks.** The maximum is the marks of the item in the student's attempt.

| Types | Right when | Partial marks, with `partialCredit: "proportional"` |
| --- | --- | --- |
| `single_choice`, `ordering_choice` | The one correct option is picked | none |
| `multiple_choice` | Every correct option is picked and no other | (right picks − wrong picks) ÷ correct options |
| `true_false` | The value is the same | none |
| `numerical` | The number is within `value` ± `tolerance` | none |
| `fill_blank` | Every blank has an accepted value | right blanks ÷ all blanks |
| `matching` | Every left item has its right item | right pairs ÷ left items |
| `ordering` | The lines are in an accepted order | right neighbours ÷ (lines − 1) |

- No answer earns 0 and is not a wrong answer. `negativeMarksPerWrong` takes marks off for each wrong answer, but not for `ordering`.
- Marks never go below 0. They are rounded to 2 decimals.
- In blanks, extra spaces and line breaks do not matter. Capitals matter only with `caseSensitive: "yes"`.

The checks before publishing, the marking and the upload limits are in [services/Assessment/questionMarking.js](../../services/Assessment/questionMarking.js): `publishErrors`, `markAnswer` and `fileErrors`. No controller uses them yet. For the reasons behind the matching and ordering rules, see the [plan](../designs/MATCHING_AND_ORDERING_QUESTIONS.md).

A `numerical` question that accepts 9.7 to 9.9. The student sees "m/s²" beside the box and types only the number:

```js
{ type: "numerical", questionLang: "en", stem: "What is the acceleration of a falling object?",
  configuration: { unit: "m/s²" },
  answerKey: { numericalAnswer: { value: 9.8, tolerance: 0.1 } }, gradingMode: "automatic" }
```

A `matching` question, where the student picks a word type for each word:

```js
{ type: "matching", questionLang: "en", stem: "Match each word with its type.",
  matchingLeft: [ { _id: "L1", label: "run" }, { _id: "L2", label: "table" } ],
  matchingRight: [ { _id: "R1", label: "adverb" }, { _id: "R2", label: "noun" }, { _id: "R3", label: "verb" } ],
  answerKey: { correctPairs: [ { leftId: "L1", rightId: "R3" }, { leftId: "L2", rightId: "R2" } ] },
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

Choices, for choice questions. Each has an `_id` that answers and the key store.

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

### `matchingLeft[]` and `matchingRight[]`

The two columns of a `matching` question. Each item has an `_id`. The labels are plain text in the question's `questionLang`.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `label` | text | yes |  | Text of the item. |
| `filePath` | text |  |  | Optional picture. |

### `configuration`

Settings for the question type. Fill in only those that apply. An empty maximum means no limit.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `minSelections` | whole number, 0 or more |  |  | Fewest choices a student must pick. |
| `maxSelections` | whole number, 1 or more |  |  | Most choices allowed. |
| `shuffleOptions` | `yes` \| `no` |  | `yes` | Whether the choices **may** be mixed. The assessment must also say `yes`. Use `no` for a question with "All of the above". |
| `allowOptionReuse` | `yes` \| `no` |  | `no` | For `matching`: whether one right item may be used several times. |
| `unit` | text |  |  | For `numerical`: the unit shown beside the answer box, such as "kg". It is not compared. |
| `maxWords` | whole number, 1 or more |  |  | Longest written answer. |
| `allowedMimeTypes[]` | list of: text |  |  | File types accepted, such as `application/pdf` or `image/*`. |
| `maxFiles` | whole number, 1 or more |  |  | Most files. |
| `maxFileSizeBytes` | whole number, 1 or more |  |  | Largest file, in bytes. |

### `answerKey`

The correct answers. **Hidden** from normal queries.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `correctOptionIds[]` | list of: id (no `ref`) |  |  | Correct items of `options[]`. |
| `correctBoolean` | true/false |  |  | Correct answer to true/false. |
| `blankAnswers[]` | list of objects, see below |  |  | Accepted answers for each gap. |
| `numericalAnswer` | object, see below |  |  | For `numerical`: the expected number. |
| `correctPairs[]` | list of objects, see below |  |  | For `matching`: the right item for each left item. |
| `acceptedOrders[]` | list of objects, see below |  |  | For `ordering`: every order that is right. |

### `answerKey.blankAnswers[]`

Accepted answers for each gap.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `blankId` | id (no `ref`) |  |  | The gap, an item in `blanks[]`. |
| `acceptedValues[]` | list of: text |  |  | All spellings accepted. |
| `caseSensitive` | `yes` \| `no` |  | `no` | Whether capitals matter. |
| `numericTolerance` | number, 0 or more |  |  | Allowed difference for numbers. 0.1 accepts 2.4 to 2.6 for 2.5. |

### `answerKey.numericalAnswer`

The expected number.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | number |  |  | The right number. |
| `tolerance` | number, 0 or more |  | `0` | Allowed difference. 0.1 accepts 2.4 to 2.6 for 2.5. |

### `answerKey.correctPairs[]`

The right item for each left item.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `leftId` | id (no `ref`) | yes |  | An item in `matchingLeft[]`. |
| `rightId` | id (no `ref`) | yes |  | An item in `matchingRight[]`. |

### `answerKey.acceptedOrders[]`

One right order. Some paragraphs have more than one.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `lineIds[]` | list of: id (no `ref`) |  |  | Every item of `lines[]` once, from first to last. |

### `referenceAnswer`

A model answer for the examiner, for answers that a person marks. **Hidden** from normal queries.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `text` | text |  |  | The model answer. |
| `keyPoints[]` | list of: text |  |  | Points a good answer should have. |

### `rubric[]`

Marking guide for manual marking. **Hidden** from normal queries. Each criterion has an `_id`.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `criterion` | text | yes |  | What is judged. |
| `maxMarks` | number |  |  | Most marks for it. |
| `levels[]` | list of objects, see below |  |  | Levels of quality. |

### `rubric[].levels[]`

The steps of quality for one criterion, from best to weakest. Optional: without levels, the examiner types a mark from 0 to `maxMarks`.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `label` | text |  |  | Name, such as Good. The teacher writes their own. |
| `marks` | number |  |  | Marks for this level. |
| `description` | text |  |  | What the work looks like at this level. |

An essay with a reference answer and a rubric:

```js
{ type: "essay", questionLang: "en", stem: "Explain the causes of soil erosion in Ethiopia.",
  configuration: { maxWords: 300 }, gradingMode: "manual",
  referenceAnswer: { text: "Soil erosion is mainly caused by...",
                     keyPoints: ["Deforestation", "Overgrazing", "Heavy rain on steep land"] },
  rubric: [
    { _id: "C1", criterion: "Explains the causes", maxMarks: 6,
      levels: [ { label: "Excellent", marks: 6, description: "Explains 3 or more causes clearly" },
                { label: "Good", marks: 4, description: "Explains 2 causes" },
                { label: "Weak", marks: 2, description: "Names causes but does not explain them" },
                { label: "None", marks: 0, description: "No correct cause" } ] },
    { _id: "C2", criterion: "Gives examples", maxMarks: 2 },
    { _id: "C3", criterion: "Clear writing", maxMarks: 2 } ] }
```

The examiner picks "Good" for the first criterion and types 2 and 1 for the others, so the essay gets 7 of 10. [AssessmentGradingRecordModel](../AssessmentGradingRecord/README.md) stores it:

```js
{ method: "manual", awardedMarks: 7, maximumMarks: 10,
  rubricScores: [ { criterionId: "C1", levelLabel: "Good", marks: 4 },
                  { criterionId: "C2", marks: 2 }, { criterionId: "C3", marks: 1 } ] }
```

### `scoring`

How marks are counted.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `partialCredit` | `none` \| `proportional` |  | `none` | `proportional` gives part of the marks for a partly correct answer. |
| `negativeMarksPerWrong` | number |  | `0` | Marks taken off for each wrong answer. It only matters with `proportional`, because a question never goes below 0. |

A `matching` question with 3 pairs, worth 3 marks. The student gets 2 right and 1 wrong:

| `partialCredit` | `negativeMarksPerWrong` | Marks |
| --- | --- | --- |
| `none` | any | 0 |
| `proportional` | 0 | 2 |
| `proportional` | 0.5 | 1.5 |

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

**Ids without a `ref`** (`populate` does not work on these; the field tables say what each one identifies): `options[].sequence[]`, `answerKey.correctOptionIds[]`, `answerKey.blankAnswers[].blankId`, `answerKey.correctPairs[].leftId`, `answerKey.correctPairs[].rightId`, `answerKey.acceptedOrders[].lineIds[]`, `learningOutcomes[].learningOutcomeId`.

**Pointed to by**

| Model | Field |
| --- | --- |
| [QuestionModel](../Question/README.md) | `familyId` |
| [QuestionModel](../Question/README.md) | `previousVersionId` |
| [AssessmentVersionModel](../AssessmentVersion/README.md) | `items[].questionId` |
| [AssessmentVersionModel](../AssessmentVersion/README.md) | `sections[].items[].pool.questionIds[]` |
| [AssessmentAttemptModel](../AssessmentAttempt/README.md) | `items[].questionId` |
| [StudentAssessmentResponseModel](../StudentAssessmentResponse/README.md) | `questionId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Every version of a question keeps the `questionLang` of the first one.
- An answer on paper is always marked by a person, even for a type that the system marks. Set this on the assessment item, not here.
- `gradingMode`, `options`, `blanks`, `lines`, `matchingLeft`, `matchingRight` and `answerKey` must fit the `type`, following `utils/questionTypes.js`.
- Never send `referenceAnswer` to a student, whatever the visibility settings say.
- Never send `answerKey`, `rubric` or `explanation` to a student, unless the assessment's visibility settings release them.
- The person who writes a question must choose its `difficulty`. Without it, no pool finds the question.
- `minSelections` is not above `maxSelections`, and neither is above the number of `options`.
- Every correct option must exist in `options`.
- Mongoose checks the allowed numbers on `save()`. An update such as `findByIdAndUpdate` checks them only with `runValidators: true`.
- `single_choice` needs exactly one correct option.
- Publish a question only when `publishErrors(question)` returns an empty list.
- New `matching` and `ordering` questions get `scoring.partialCredit: "proportional"`, because the model default is `none`.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 08b question banks and assessments](../designs/BATCH_08B_QUESTION_BANKS_AND_ASSESSMENTS.md)
- [Plan for matching and ordering questions](../designs/MATCHING_AND_ORDERING_QUESTIONS.md)
- [Plan for exam randomization](../designs/EXAM_RANDOMIZATION.md)
