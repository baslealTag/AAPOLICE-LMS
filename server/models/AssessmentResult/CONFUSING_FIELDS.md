# AssessmentResultModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Three kinds of marks

`rawMarks` 17 − `latePenaltyMarks` 1 = `awardedMarks` 16. Use `awardedMarks`.

## 2. A low total may only be unfinished

While `pendingManualItems` is 2, two answers are missing from the total. They are not zero. Show "marking in progress".

## 3. `final` is not `released`

Final means the teacher is done. The student sees marks only after `release.marksReleasedAt`.

## 4. `counted` when attempts are averaged

With best, latest or first, one attempt has `counted: "yes"`. With `average`, all of them contribute, so mark each as counted and take the average.

## 5. `history[].resultStatus`

The same as `status`, under another name.
