# CourseResultModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Why are the scheme, policy and scale stored?

Next year an A- may start at 85 instead of 80. The stored versions explain this grade forever, whatever changes later.

## 2. `totalScore`, `roundedScore`, `gradePoint`

86.4 is calculated, 86 is after rounding, and 3.75 is the point for A-. Rounding happens once, before the grade is chosen.

## 3. `componentId`, `gradeBandId`, `specialGradeId`, `requirementId` have no `ref`

| Field | Where to look |
| --- | --- |
| `componentId` | `components[]` of the AssessmentSchemeVersion |
| `gradeBandId` | `bands[]` of the GradingScaleVersion |
| `specialGradeId` | `specialGrades[]` of the GradingScaleVersion |
| `requirementId` | `requirements[]` of the CurriculumVersion |

## 4. Why copy the letter and points too?

So a transcript can be made, and history read, without opening the grading scale.

## 5. Special grades are decisions

I (incomplete) and W (withdrawn) are given by a person, not calculated from marks. The score fields can be empty.

## 6. `calculated` is not official

Students should not see it as their grade, and it must not enter the GPA.

## 7. A correction changes other records too

After a new version, recalculate StudentAcademicStanding for that term and later ones, and replace transcripts that showed the old grade.
