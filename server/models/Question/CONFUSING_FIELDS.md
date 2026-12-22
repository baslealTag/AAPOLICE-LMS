# QuestionModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. One record is one version

"Question 17" with three versions is three records sharing a `familyId`. To list questions once each, take the newest published version of each family. For the first version, set `familyId` to its own `_id`.

## 2. The answer key seems to be missing

It is hidden on purpose. Only marking code should ask: `Question.findById(id).select("+answerKey")`. The same goes for `+rubric` and `+explanation`.

## 3. Answers are ids, not letters

"A" and "B" depend on the shuffled order. Responses and the key store option `_id`s. A new version has its own option ids, so compare only within one version.

## 4. `defaultMarks` is only a suggestion

The marks that count are in `AssessmentVersion.items[].marks`.

## 5. Two settings about shuffling

`configuration.shuffleOptions` is for this question; `AssessmentVersion.shuffleOptions` is for a whole assessment. The schema does not say which wins, so the attempt service must follow one fixed rule. The order used is stored on the attempt.

## 6. Fill-in questions are not always automatic

They can be marked by the system only if `acceptedValues` are filled in. Otherwise use `gradingMode: "manual"`.
