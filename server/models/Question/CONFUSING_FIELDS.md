# QuestionModel: fields that might confuse you

One revision of a question.

## 1. One document = one revision

Editing a published question creates a new document with `version + 1`. All revisions share `familyId`. Assessments point at the exact revision they used.

## 2. `answerKey`, `rubric`, `explanation` are hidden

They use `select: false`, so a normal query does not return them. You must ask for them explicitly, e.g. `.select('+answerKey')`, and only in grading code.

## 3. `options[]._id` and `blanks[]._id`

Answers and the answer key refer to these ids, not to the option text.

## 4. `typeCode`

Copy of the question type's code for quick filtering; `questionTypeId` is the real link.

## 5. `defaultMarks`

Default only. The marks that count are set on the assessment item.

## 6. `learningOutcomes[]`

Each item names a course version and the id of one outcome inside its `learningOutcomes[]`.

## 7. `gradingMode`

Fill-in-the-blank is only automatic if accepted answers are configured; otherwise manual.
