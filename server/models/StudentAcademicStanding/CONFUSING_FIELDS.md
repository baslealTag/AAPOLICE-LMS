# StudentAcademicStandingModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Recommendation and decision

| | `recommendation` | `decision` |
| --- | --- | --- |
| Made by | the system | people |
| Can say | `dismissal_review`, `undetermined` | `suspended`, `dismissed` |

Only `decision.outcome` is official. The computer never dismisses anyone.

## 2. `undetermined` is not good standing

It means no rule fitted. A person must look.

## 3. Attempted, earned and GPA credits

Abebe takes 18 credits, fails a 3-credit course, and all count for GPA: attempted 18, earned 15, GPA credits 18. A Pass/Fail course is attempted and earned, but not in GPA credits.

## 4. Empty GPA is not 0

`gpa: null` means there was nothing to calculate, for example when every course was withdrawn. Show "–", not 0.00.

## 5. `priorConsecutiveProbationTerms`

If Abebe was on probation in the last two terms, it is 2, whatever happens this term.

## 6. One corrected grade changes many records

CGPA builds up. If a grade of semester 1 changes in semester 4, the standings of semesters 1 to 4 all need new versions.

## 7. Why is there no return term?

When a student is suspended after Semester 2, next year's terms may not be in the system yet. So the decision says only how long: `minimumTermsOut`. The term is chosen in a [ReadmissionRequest](../ReadmissionRequest/README.md) once it exists and the failed courses are given again.

## 8. `suspended` and `dismissed`

A suspended student may ask to come back to the same program. A dismissed one may not.

## 9. Suspended for behavior?

Not here. This model is about grades. Misconduct is a [DisciplinaryCase](../DisciplinaryCase/README.md).
