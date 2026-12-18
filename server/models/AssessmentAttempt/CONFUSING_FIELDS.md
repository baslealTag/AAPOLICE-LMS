# AssessmentAttemptModel: fields that might confuse you

One attempt or submission.

## 1. `items[]`

The exact questions, order and option order drawn when the attempt started, so reloading shows the same paper.

## 2. `slotId` vs `questionId`

`slotId` is the position in the assessment version; `questionId` is the exact question shown there (important for random pools).

## 3. `deadlineAt` vs `effectiveRules.dueAt`

`dueAt` is the deadline for the assignment. `deadlineAt` is when this attempt must end: the earlier of start time + time limit and the closing time.

## 4. `effectiveRules`

The rules after this student's overrides, copied at start.

## 5. `submitted` vs `auto_submitted`

Student pressed submit vs the system submitted when time ran out.

## 6. `submissionKey`

Stops a double click or retry from submitting twice.

## 7. `voided`

Cancelled by staff (for example misconduct); kept for history.
