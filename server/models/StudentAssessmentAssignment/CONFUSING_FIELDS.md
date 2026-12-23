# StudentAssessmentAssignmentModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. "Assignment" has three meanings here

This model **gives** an assessment to a student. TeachingAssignment gives a course to a teacher. Homework is an Assessment with `purpose: "assignment"`.

## 2. Which deadline counts?

`overrides.dueAt` if filled, otherwise `AssessmentVersion.timing.dueAt`. Each setting works this way on its own.

## 3. `extraMinutes` and `dueAt`

Extra minutes make a 20-minute quiz 30 minutes. A later `dueAt` moves the deadline but does not lengthen the attempt.

## 4. `excused` is not zero

An excused student should not get 0. The course calculation must leave the assessment out.

## 5. The due-date index covers only personal deadlines

It is on `overrides.dueAt`. Normal deadlines are on the version, so a list ordered by deadline has to combine both.

## 6. `absent`, `excused` and 0

| Case | What it means |
| --- | --- |
| `absent` | The student did not come, and nobody has decided yet |
| `excused` | Staff decided that the assessment does not count for this student |
| 0 marks | A mark, with an attempt and a grading record |

For a makeup exam, set the status back to `assigned` and put the new date in `overrides`. To give 0, create the attempt and enter 0 as the mark.
