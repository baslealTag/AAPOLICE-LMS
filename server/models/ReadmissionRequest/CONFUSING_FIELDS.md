# ReadmissionRequestModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Rule, suspension or return?

| Question | Where |
| --- | --- |
| How long must students stay out, and who may come back? | `readmissionRules` in AcademicPolicyVersion, once for everyone |
| How long must Abebe stay out? | `decision.minimumTermsOut` in his StudentAcademicStanding (grades) or DisciplinaryCase (misconduct) |
| In which term does Abebe come back? | `returnTermId` here |

When Abebe is suspended, next year's terms may not exist yet. Only the last question needs them, so only this model has a term.

## 2. The waiting time is not the return term

It gives the **earliest** term. Courses are often given once a year, so the right term can be later:

| Failed in | Must stay out | Waiting time over from | Courses given again | Returns |
| --- | --- | --- | --- | --- |
| Semester 2 | 1 term | next Semester 2 | next Semester 2 | next Semester 2 |
| Semester 1 | 1 term | next Semester 1 | next Semester 1 | next Semester 1 |

With two semesters a year, one term out leads back to the same semester. With `minimumTermsOut: 2` after failing in Semester 2, the waiting time ends in Semester 1 of the second year, but the courses come in Semester 2, so the student waits one more.

## 3. `none_offered` and `not_planned`

`none_offered`: the term is planned and none of the courses is in it. `not_planned`: the term has no offerings at all yet, so check again later.

## 4. `courseCheck` is not a broken rule

It is a warning. The office may still approve, for example when the student can take other courses in that term. `brokenRules` is only about `readmissionRules`, so it stays empty for a `disciplinary` return: those rules are about grades.

## 5. A course that is not given any more

Readmission does not replace it. An approved substitute course is a separate decision.

## 6. Readmission or a new admission?

This request reopens the **same** enrollment. A student who comes back years later under a new admission gets a new StudentProgramEnrollment with `previousEnrollmentId`.
