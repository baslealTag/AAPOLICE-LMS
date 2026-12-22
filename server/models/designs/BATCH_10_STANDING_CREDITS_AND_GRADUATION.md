**Purpose Of The Model (StudentHoldModel):** is a restriction that blocks chosen services for a student until it is released.

**Purpose Of The Model (AcademicCreditRecognitionModel):** is a request to count study done elsewhere, or earlier, toward a student's program.

**Purpose Of The Model (StudentAcademicStandingModel):** is a student's GPA, standing and year progression in one program at the end of one term.

**Purpose Of The Model (GraduationApplicationModel):** is a student's application for a degree: requirement check, unit clearances, approval and conferral.

# Batch 10: holds, credit recognition, standing and graduation

Status: **schemas written 2026-12-22. Controllers and services are not implemented.**
Models, in order: StudentHoldModel -> AcademicCreditRecognitionModel -> StudentAcademicStandingModel -> GraduationApplicationModel.

Field meanings are in the schema comments and in each model's `README.md` and
`CONFUSING_FIELDS.md`. Conventions are as in
[batch 4](BATCH_04_ADMISSION_AND_INITIAL_REGISTRATION.md).

## Changes to existing models

`AcademicPolicyVersionModel.graduationRules` gains `distinctions`, a list of titles with their lowest CGPA.

## How it works

1. **Holds.** An office or an automatic job places a hold. Registration, document and graduation services look for active holds that block them, and skip a service covered by a valid waiver.
2. **Credit recognition.** The student lists earlier courses against curriculum requirements. Each line is accepted or rejected, and accepted credits count from `effectiveTermId`.
3. **Standing.** After the term's grades are approved, the system calculates GPA from approved current CourseResults, applies the pinned policy's rules, and saves a recommendation. The academic commission confirms the decision.
4. **Graduation.** The student applies, the audit checks every requirement, each office clears the student, the workflow approves, and conferral sets StudentProgramEnrollment to `completed`.

## Rules the services must check

- Evaluate `standingRules` by priority. If none matches, save `undetermined`, never good standing.
- Use one rounding method for GPA, from the policy's `gpaRules`, and compare thresholds in the same way everywhere.
- Handle repeated courses with `gpaRules.repeatHandling`.
- A requirement can be recognized once, and not when the course was already passed.
- Confirming `suspended` or `dismissed` must also update StudentProgramEnrollment `status`.
- For `suspended`, set `decision.returnTermId` and refuse registration before that term.
- Revoking a credit recognition needs a new standing version for its effective term and every later term.
- Run the audit and the hold check again just before conferral.

## Examples

**StudentHoldModel.** Abebe has an unpaid invoice. The system places a `financial` hold that blocks `term_registration` and `document_issuance`. He pays, and the hold is released.

**AcademicCreditRecognitionModel.** Sara passed Calculus I (4 credits, B+) at Addis Ababa University and transfers to AASTU. One line matches it to the MATH101 requirement and 3 credits are recognized.

**StudentAcademicStandingModel.** After semester 2 Abebe has a term GPA of 1.80 and a CGPA of 1.95. The policy recommends `probation`, and the academic commission confirms it.

**GraduationApplicationModel.** Hana applies to graduate in 2027 semester 2. The audit shows 180 of 180 credits and CGPA 3.45. Library and finance clear her, the senate approves, and conferral sets her enrollment to `completed`.

## Questions to decide

1. Do recognized credits ever count toward GPA? The default is no.
2. Which offices must clear a graduating student? The enum has department, library, finance, housing and registrar.
3. What are the CGPA limits for Distinction and Great Distinction? The policy now has a field for them (`graduationRules.distinctions`).
