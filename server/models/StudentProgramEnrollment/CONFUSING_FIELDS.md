# StudentProgramEnrollmentModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Enrollment, placement or term registration?

| Model | Happens | Says |
| --- | --- | --- |
| StudentProgramEnrollment | once per admission | "admitted to Engineering in 2026" |
| StudentProgramPlacement | once per stage | "now in Mechanical" |
| StudentTermRegistration | once per term | "registered for Semester 1" |

## 2. `programId` may not be the current program

It is the program of **admission**. For a student who chose a major, read the active placement.

## 3. The pinned versions do not follow updates

`curriculumVersionId` and `academicPolicyVersionId` stay as they were at admission, even when newer versions are published. The active placement has its own pair, which counts for the current stage.

## 4. `completionDate` and `endDate`

A graduate has both. Someone who withdrew has only `endDate`.

## 5. Previous enrollment, previous placement

`previousEnrollmentId` links **admissions** (left in 2020, readmitted in 2024). Moving from a common year to a major does not use it.

## 6. Why does `financialPolicyCode` hold a code and not an id?

The family is chosen once, but its rules may get a new version each year. Every invoice, cost and decision saves the exact version it used.

## 7. Is `financialPolicyCode` the student's policy today?

Not always. It is where the student **began**. A student who moves from cost sharing to normal payment gets a [FinancialPolicyChangeRequest](../FinancialPolicyChangeRequest/README.md), and this field stays as it is. For any day, the last approved request that has started counts, otherwise this field. That way the terms before the move keep the old rules.
