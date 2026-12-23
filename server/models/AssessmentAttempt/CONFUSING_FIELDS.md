# AssessmentAttemptModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `deadlineAt` and `effectiveRules.dueAt`

`dueAt` is the deadline for everyone (Friday 18:00). `deadlineAt` is when **this attempt** ends: start plus time limit, or the closing time, whichever is earlier.

## 2. Why store the questions again?

With random questions and mixed order every student has a different paper. `items` keeps the exact one, so a page reload shows the same.

## 3. `submitted` or `auto_submitted`?

Both are handed in and are marked. The difference only shows who pressed the button.

## 4. No marks here

Marks for each answer are in AssessmentGradingRecord, and the total in AssessmentResult.

## 5. A paper attempt was never "in progress"

Staff create it after the exam, already `submitted`. `submittedAt` is when the exam ended, and `createdAt` is when staff opened the mark entry. `deadlineAt` and `clientAudit` stay empty, because the student did not use the system.

## 6. A hybrid exam has one attempt, not two

The online answers and the marks typed from the answer sheet belong to the same attempt, so there is one result. `status: "submitted"` means only that the online part was handed in. The result cannot be final until every paper mark is entered.
