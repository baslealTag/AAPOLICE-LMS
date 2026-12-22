# AssessmentSchemeVersionModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. The scheme belongs to a section, not a course

Section A and Section B of MATH201 can have different schemes.

## 2. Combining several quizzes

With quizzes of 6, 8, 9 and 10 out of 10:

| Setting | Counted |
| --- | --- |
| `average` | (6+8+9+10) ÷ 4 = 8.25 |
| `average`, `dropLowest: 1` | (8+9+10) ÷ 3 = 9 |
| `best_n`, `bestN: 3` | the best three: 8, 9, 10 |

## 3. `minimumPercentRequired` can fail a student with a good total

A student with 70 in total but 35% in the final exam does not pass if the final needs 40%.

## 4. Rounding here and in the grading scale

This `rounding` is applied to the course total. GradingScaleVersion also has `scoreRounding`. Round only once: agree which one applies, because rounding twice can change a grade.

## 5. New version, new component ids

Assessments store `assessmentSchemeVersionId` **and** `schemeComponentId`. After publishing version 2, move them to the matching component.
