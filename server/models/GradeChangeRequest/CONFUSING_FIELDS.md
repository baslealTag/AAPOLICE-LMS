# GradeChangeRequestModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `courseResultId` and `resultingCourseResultId`

The old version in question, and the new one the request created.

## 2. `open` and `status`

`status` tells the story; `open` exists so that the database can refuse a second request for the same grade. The service must set it to `no` when the request ends.

## 3. Where does the deadline come from?

From `gradeChangeRules` in the AcademicPolicyVersion: `appealWindowDays` for appeals, `incompleteCompletionDays` for an I. It is saved here, so a later policy change does not move it.

## 4. A grade can go down

Nothing in the schema limits a change to a better grade.

## 5. `requestedBy` and `studentId`

In an instructor correction the first is the instructor. The student is always `studentId`.
