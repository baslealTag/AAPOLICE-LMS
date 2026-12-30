# DisciplinaryCaseModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. "Dismissed for two years" is `suspended`

People say a student is dismissed for two years. Here, everyone who may come back is `suspended`, and `expelled` is for good.

## 2. Semesters, not dates

Two years is `minimumTermsOut: 4` when a year has two semesters. Summer terms do not count. A calendar date would be wrong: two years from 15 November 2026 ends after Semester 1 of 2028 has started, and the student would lose one more semester.

## 3. `termId` and `termCounts`

`termId` is **not** the term of return. It is where counting starts, and it already exists on the day of the decision.

| Decided | `termId` | `termCounts` | Out for 4 | May return |
| --- | --- | --- | --- | --- |
| in the middle of Semester 1, 2026 | S1 2026 | `yes` | S1 2026 to S2 2027 | S1 2028 |
| the same day, but he may finish the semester | S1 2026 | `no` | S2 2026 to S1 2028 | S2 2028 |
| in the break after Semester 2, 2026 | S2 2026 | `no` | S1 2027 to S2 2028 | S1 2029 |

## 4. Nothing happens by itself after two years

The student asks to return with a [ReadmissionRequest](../ReadmissionRequest/README.md) once the term exists. Approval releases the hold and reopens the enrollment.

## 5. `decision` is always the one in force

Read only `decision`. `appeal.previousDecision` is history.

## 6. `description` and `internalNote`

The student reads `description`. Names of witnesses belong in `internalNote`, which must be asked for with `.select("+internalNote")`.
