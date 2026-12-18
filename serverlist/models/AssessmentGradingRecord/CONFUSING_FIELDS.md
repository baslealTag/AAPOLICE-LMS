# AssessmentGradingRecordModel: fields that might confuse you

A score for one response.

## 1. `revision` and `current`

A regrade adds a new record (revision 2, 3...) and marks the old one `current: no`. Scores are never overwritten.

## 2. `method`

`automatic` (from `graderAdapter`) or `manual` (from `gradedBy` and `teachingAssignmentId`).

## 3. `reason`

Required from revision 2: why the score changed.

## 4. `rubricScores[].criterionId`

Has no `ref`. It is an item `_id` in the question's `rubric[]`.

## 5. Grading queue

There is no queue model. A manual item with no current grading record is waiting to be graded.
