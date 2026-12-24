# StudentAssessmentResponseModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Which field holds the answer?

| `responseShape` | Field |
| --- | --- |
| `option_ids` | `selectedOptionIds` |
| `boolean` | `booleanValue` |
| `blanks` | `blankValues` |
| `number` | `numericValue` |
| `matches` | `matchValues` |
| `line_order` | `orderedLineIds` |
| `text` | `textValue` |
| `files` | `filePaths` |
| `text_and_files` | `textValue` and `filePaths` |

## 2. What is `saveSequence` for?

On a slow connection an old save can arrive after a newer one. The server refuses a save whose number is not higher than the stored one, so newer work is not lost.

## 3. An unanswered question

`booleanValue` empty means not answered; `false` is an answer. In the same way, `numericValue: 0` is an answer. Do not treat them the same.

## 4. `slotId` has no `ref`

It is an item in `AssessmentVersion.sections[].items[]`. When you save an answer, look it up by `attemptId`, `slotId` **and** `questionId`, because a pool can put several questions in one place.

## 5. An answer on paper

A paper exam, and the paper part of a hybrid exam, has one empty response for each item, so that each mark has something to point to. `answerMethod: "paper"` says that the empty fields do not mean the student left the question blank.
