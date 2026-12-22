# AcademicPolicyVersionModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Empty lists mean "everyone"

Empty `programIds` = all programs. The four lists work together: levels [undergraduate] + modes [evening] = evening undergraduates only.

## 2. `organizationUnitId` does not limit the policy

A policy owned by the College of Engineering still applies to every program unless `programIds` says otherwise.

## 3. Three credit limits

With 12 / 21 / 24:

| Credits | Result |
| --- | --- |
| 10 | Underload: needs the underload approval |
| 18 | Fine |
| 23 | Needs the overload approval |
| 25 | Not allowed under this policy |

## 4. Standing rules: order matters

The first match wins. If "good standing, CGPA at least 0" came first, nobody would reach probation. Put the strictest rules first. `minimumCgpa` is included and `maximumCgpa` is not, so CGPA 2.0 does **not** match `maximumCgpa: 2.0`. All conditions in one rule must be true; empty ones are ignored.

## 5. `repeatHandling`

Abebe got D, then B, for the same course. `latest` and `highest` count B; `all` counts both. If he got B and then D, `latest` counts the **D**. All attempts stay on record in every case.

## 6. `appealWindowDays` counts from publication

Not from the day the teacher submitted. The service uses it to fill `GradeChangeRequest.filingDeadlineAt`.

## 7. Which policy applies to a student?

The version stored on their enrollment or current placement, not the newest one.
