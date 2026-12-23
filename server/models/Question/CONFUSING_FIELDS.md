# QuestionModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. One record is one version

A published question is never edited, because students may already have answered it. A correction is saved as a new record with a new `_id`. `familyId` keeps the versions together: every version stores the `_id` of the first one.

Example, one question corrected twice:

| `_id` | `familyId` | `version` | `previousVersionId` | `stem` |
| --- | --- | --- | --- | --- |
| A1 | A1 | 1 | empty | What is 2 + 2 ? (typing mistake) |
| B7 | A1 | 2 | A1 | What is 2 + 2? |
| C4 | A1 | 3 | B7 | What is the sum of 2 and 2? |

- **Show each question once in a bank:** take the newest published version of each `familyId`.
- **See the history:** find all records with the same `familyId`.
- **No repeated version:** the unique index refuses a second record with the same `familyId` and `version`.
- **Exams store the exact `_id`, not `familyId`:** an exam that uses B7 still shows B7 after C4 is created, so past results stay correct.

The schema does not fill `familyId`. The controller must set it to the record's own `_id` for the first version, and copy it for every later version. If it is left empty, the unique index does not check that record.

## 2. The answer key seems to be missing

It is hidden on purpose. Only marking code should ask: `Question.findById(id).select("+answerKey")`. The same goes for `+rubric`, `+explanation` and `+referenceAnswer`.

## 3. Answers are ids, not letters

"A" and "B" depend on the shuffled order. Responses and the key store option `_id`s. A new version has its own option ids, so compare only within one version.

## 4. `defaultMarks` is only a suggestion

The marks that count are in `AssessmentVersion.items[].marks`. In a pool, they are set for each difficulty, so every student's exam has the same total.

## 5. Two settings about shuffling

Choices are mixed only when both say `yes`:

| `AssessmentVersion.shuffleOptions` | `configuration.shuffleOptions` | Mixed? |
| --- | --- | --- |
| `yes` | `yes` (default) | Yes |
| `yes` | `no` | No, for example with "All of the above" |
| `no` (default) | any | No |

The right column of a `matching` question and the lines of an `ordering` question are always mixed. The order used is stored on the attempt.

## 6. Fill-in questions are not always automatic

They can be marked by the system only if `acceptedValues` are filled in. Otherwise use `gradingMode: "manual"`.

## 7. The type called `description`

It shows instructions between questions. It takes no answer and has no marks.

## 8. Adding a new `type`

Add it to `utils/questionTypes.js`, together with the code that shows it and marks it. The model reads its allowed values from that file, so any other value is refused.

## 9. One question has one language

Names in other models have Amharic and English together. A question does not: `questionLang` says its language, and its texts are plain text. The same question in another language is a separate question with its own `familyId`, not a new version, because it has its own option ids and answer key.

## 10. `sequence` lists lines from first to last

"2, 4, 1, 3" means that line 2 comes first, then line 4. It does not mean that line 1 goes to place 2.

## 11. The ids can give the answer away

MongoDB ids count upward in the order they are created. If a teacher types the lines in the right order, a student could sort the ids and find it. When the question is published, the server must mix the parts and give them new ids. See the [plan](../designs/MATCHING_AND_ORDERING_QUESTIONS.md). This is not built yet.

## 12. `ordering` or `ordering_choice`?

Both show `lines`. In `ordering` the student moves the lines, and the key is `acceptedOrders`. In `ordering_choice` the lines stay still and the student picks one option, so the key is `correctOptionIds`, as in `single_choice`. Partial marks exist only for `ordering`.

## 13. `matchingLeft`, `matchingRight` and `correctPairs`

The student sees the two columns and picks a right item for each left item. The right column can have more items than the left, so the last pair cannot be found by elimination. The pairs are only in the hidden `answerKey.correctPairs`. Never put them beside the columns, because a normal query would send them to the student.

A matching question does not use `options`.

## 14. `filePath` in `options`, `lines`, `matchingLeft` and `matchingRight`

It is an optional picture, stored as an upload path. Leave it empty for normal text. `label` is still required, so a picture always has some text with it.

## 15. No limit is empty, not 0

To set no limit, leave `maxSelections`, `maxWords`, `maxFiles` or `maxFileSizeBytes` empty. 0 is refused, because a question that allows 0 words or 0 files cannot be answered. `minSelections` may be 0, which means the student may pick nothing. `numericTolerance: 0` means the number must be exact, and it may have decimals, such as 0.1.

## 16. `answerMethod` and `gradingMode`

| Field | Question it answers | Values |
| --- | --- | --- |
| `answerMethod` | Where does the student answer? | `system` = on screen, `paper` = on an answer sheet |
| `gradingMode` | Who marks the answer? | `automatic` = the system, `manual` = a person |

They are separate because an essay typed on screen is `system` and `manual`. An answer on paper is always marked by a person.

`answerMethod` here is only the default. The same question can be on screen in a quiz and on paper in a final exam, so the assessment decides:

| Assessment's `deliveryMode` | Where the question is answered |
| --- | --- |
| `online` | On screen. If an item is set to `paper`, publishing is refused |
| `paper` | On paper, whatever the question says |
| `hybrid` | Each item's own `answerMethod`, copied from the question at first |

## 17. `referenceAnswer`, `answerKey`, `explanation` and `rubric`

| Field | What it is | Can a student see it? |
| --- | --- | --- |
| `answerKey` | The right answer, for the system to compare | Only when the assessment releases it |
| `explanation` | The worked solution, written for students | Only when the assessment releases it |
| `rubric` | How the marks are divided | Only when the assessment releases it |
| `referenceAnswer` | A model answer and key points for the examiner | Never |

## 18. `numerical` or a blank with `numericTolerance`?

Use `numerical` when the whole answer is one number. Use a blank with `numericTolerance` when the number is a gap in a sentence.

## 19. `file_submission` or `workout`?

In `file_submission` the answer is only files. In `workout` the student can type the solution, upload it, or both.

## 20. `rubric[].levels` and `difficulty`

`difficulty` says how hard the question is. `levels` say how good a student's answer is, with the marks for each step. See the [essay example](README.md#rubriclevels).
