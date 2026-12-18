# StudentProgramEnrollmentModel: fields that might confuse you

A student's enrollment in one program, with the curriculum, policy, pathway, campus, cohort and study mode fixed at admission.

## 1. Pinned versions

`curriculumVersionId`, `academicPolicyVersionId` and `pathwayVersionId` are what applied at admission. Later stages are in StudentProgramPlacement, which has its own pins.

## 2. Student vs enrollment

One Student can have several enrollments (second degree, dual degree). Most academic records point to the enrollment, not the Student.

## 3. `enrollmentNumber` vs student number

`enrollmentNumber` identifies this enrollment; the student number is in StudentIdentifier.

## 4. `completionDate` vs `endDate`

Completion = graduated. End date = the enrollment ended for any reason (withdrawn, transferred).

## 5. `previousEnrollmentId`

The enrollment this one continues from (for example after a transfer).

## 6. `sourceSystem` / `externalId` / `importBatchId`

Only filled for records that came from an import or an old system. A normal record created in the app leaves them empty. The partial unique index only checks rows where both strings exist.
