# CourseResultModel: fields that might confuse you

The versioned course grade.

## 1. Pinned references

Scheme, policy and grading scale versions used are stored so the grade can always be explained later.

## 2. `totalScore` vs `roundedScore`

Rounded once by the scheme's rules, before choosing the grade band.

## 3. `gradeBandId` / `specialGradeId`

Ids of items inside the grading scale's `bands[]` or `specialGrades[]` (no `ref`). Only one is set; special grades like I or W are set by a decision, not calculated.

## 4. Copied grade fields

`gradeLabel`, `gradePoint`, `isPassing`, `countsTowardGpa` are copies so history stays readable even if the scale changes.

## 5. `version` / `current` / `superseded`

An approved grade is never edited; a correction creates a new version and the old one becomes `superseded`.

## 6. `gradeChangeRequestId`

Has no `ref` yet; the grade change model comes in batch 9.

## 7. `creditApplications`

Copied from the course registration: which programs this grade counts toward and with how many credits.
