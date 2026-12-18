# StudentAssessmentAssignmentModel: fields that might confuse you

One student receiving one assessment.

## 1. Not a teaching assignment

This gives an assessment to a student. TeachingAssignment gives a course to an instructor.

## 2. `overrides`

Individual changes for this student (extension, extra time, more attempts). Empty means the version's normal rules apply.

## 3. `extraMinutes` vs `dueAt`

Extra minutes lengthen each timed attempt; `dueAt` moves the deadline.

## 4. `attemptsUsed`

A counter the system updates.

## 5. `current`

`no` when replaced by an assignment to a newer version.

## 6. `studentCourseRegistrationId`

The enrolled course that entitles the student; dropping the course can revoke the assignment.
