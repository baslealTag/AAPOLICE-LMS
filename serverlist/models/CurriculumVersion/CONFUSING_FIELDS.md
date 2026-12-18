# CurriculumVersionModel: fields that might confuse you

One version of a program's curriculum: study periods (Year 1 Sem 1, ...), required courses with their credits, prerequisites and completion rules.

## 1. `code` vs `seriesCode`

`seriesCode` names the family (mech_regular). `code` names one version (mech_regular_2026). `version` is the number inside the series.

## 2. `studyPeriods[]._id`

Year/semester slots. Class groups point here with `studyPeriodId` (no ref).

## 3. `requirements[]._id`

Course registrations and offerings point here with `requirementId` (no ref).

## 4. `requirements[].credits`

The credits this program gives for the course. Another curriculum can give the same course different credits.

## 5. `prerequisites[]` uses Course, not CourseVersion

Any version listed in `acceptedCourseVersionIds` counts; empty means any version of that course.

## 6. `corequisiteCourseIds`

Courses that must be taken in the same term (or passed before, if the policy allows).

## 7. `courseCategory`

Both categories are compulsory; it only labels major vs supporting/common courses.

## 8. `validFrom` / `validUntil`

`validUntil` is exclusive: the version stops applying at that instant. An empty `validUntil` means no end yet.

## 9. `sourceSystem` / `externalId` / `importBatchId`

Only filled for records that came from an import or an old system. A normal record created in the app leaves them empty. The partial unique index only checks rows where both strings exist.
