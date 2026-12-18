# AssessmentResultModel: fields that might confuse you

The total for one attempt.

## 1. `rawMarks` vs `awardedMarks`

Raw = sum of current grading records. Awarded = raw minus `latePenaltyMarks`.

## 2. `pendingManualItems`

While above 0 the result stays `provisional`. Pending items are not treated as zero.

## 3. `final` vs `release`

Final = grading is complete. `release` dates = when the student can see marks, feedback and answers.

## 4. `counted`

Whether this attempt is the one used by the selection rule (best, latest...).

## 5. `contribution`

Copied from the assessment. `non_marked` results never reach CourseResult.

## 6. `history`

Earlier totals with the reason for each change.
