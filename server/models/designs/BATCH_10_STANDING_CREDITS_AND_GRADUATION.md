**Purpose Of The Model (StudentHoldModel):** is a restriction that blocks chosen services for a student until it is released.

**Purpose Of The Model (AcademicCreditRecognitionModel):** is a request to count study done elsewhere, or earlier, toward a student's program.

**Purpose Of The Model (StudentAcademicStandingModel):** is a student's GPA, standing and year progression in one program at the end of one term.

**Purpose Of The Model (DisciplinaryCaseModel):** is one accusation of misconduct against a student, with the hearing, decision and appeal.

**Purpose Of The Model (ReadmissionRequestModel):** is a student's request to come back to a program after a suspension or withdrawal, in a chosen term.

**Purpose Of The Model (GraduationApplicationModel):** is a student's application for a degree: requirement check, unit clearances, approval and conferral.

# Batch 10: holds, credit recognition, standing and graduation

Status: **schemas written 2026-12-22. Controllers and services are not implemented.**
Models, in order: StudentHoldModel -> AcademicCreditRecognitionModel -> StudentAcademicStandingModel -> DisciplinaryCaseModel -> ReadmissionRequestModel -> GraduationApplicationModel.

Field meanings are in the schema comments and in each model's `README.md` and
`CONFUSING_FIELDS.md`. Conventions are as in
[batch 4](BATCH_04_ADMISSION_AND_INITIAL_REGISTRATION.md).

## Changes to existing models

`AcademicPolicyVersionModel.graduationRules` gains `distinctions`, a list of titles with their lowest CGPA.

`AcademicPolicyVersionModel.readmissionRules` is new (2026-12-30): how long a suspended student stays out, the CGPA to come back, how often, and who approves. `readmission` is no longer a type of StudentServiceRequest.

## How it works

1. **Holds.** An office or an automatic job places a hold. Registration, document and graduation services look for active holds that block them, and skip a service covered by a valid waiver.
2. **Credit recognition.** The student lists earlier courses against curriculum requirements. Each line is accepted or rejected, and accepted credits count from `effectiveTermId`.
3. **Standing.** After the term's grades are approved, the system calculates GPA from approved current CourseResults, applies the pinned policy's rules, and saves a recommendation. The academic commission confirms the decision.
4. **Discipline.** A case is reported, the student is heard and the committee decides: no violation, a warning, community service, a suspension or an expulsion. A student with community service keeps studying. A suspension counts regular terms from the term of the decision and places a hold without an end date on all programs.
5. **Readmission.** A suspension says only how many regular terms the student stays out, because next year's terms may not exist yet. When they do, the student asks to return in one of them and lists the failed courses. The system checks the policy and whether the courses are given in that term, and the office decides.
6. **Graduation.** The student applies, the audit checks every requirement, each office clears the student, the workflow approves, and conferral sets StudentProgramEnrollment to `completed`.

## Rules the services must check

- Evaluate `standingRules` by priority. If none matches, save `undetermined`, never good standing.
- Use one rounding method for GPA, from the policy's `gpaRules`, and compare thresholds in the same way everywhere.
- Handle repeated courses with `gpaRules.repeatHandling`.
- A requirement can be recognized once, and not when the course was already passed.
- Confirming `suspended` or `dismissed` must also update StudentProgramEnrollment `status`.
- For `suspended`, copy `readmissionRules.minimumTermsOut` to the decision.
- An academic `suspended` or `dismissed` also places an `academic` hold without an end date, with the standing as its `source`.
- Refuse registration of a suspended student until a ReadmissionRequest is approved, and then for every term before its `returnTermId`.
- A disciplinary `suspended` or `expelled` places the hold and updates every open StudentProgramEnrollment, in the same transaction.
- A disciplinary `community_service` places no hold and changes no enrollment. Work that is not done leads to a new case, not to a changed decision.
- Refuse any readmission of an expelled or academically dismissed student, also one asked for as a `withdrawal`.
- Registration checks StudentProgramEnrollment `status` as well as holds. The finance check in `services/Finance/registration.js` looks only at holds and money.
- A student suspended during a term also has the term and course registrations withdrawn and the housing allocation ended. Otherwise meals and allowances go on.
- Approving a readmission sets StudentProgramEnrollment to `active` and releases the hold of the suspension, in the same transaction.
- When none of the courses to repeat is given in the return term, warn and suggest the next term with the same `regularTermNumber`. The office may still approve with a note.
- Revoking a credit recognition needs a new standing version for its effective term and every later term.
- Run the audit and the hold check again just before conferral.

## Examples

**StudentHoldModel.** Abebe has an unpaid invoice. The system places a `financial` hold that blocks `term_registration` and `document_issuance`. He pays, and the hold is released.

**AcademicCreditRecognitionModel.** Sara passed Calculus I (4 credits, B+) at Addis Ababa University and transfers to AASTU. One line matches it to the MATH101 requirement and 3 credits are recognized.

**StudentAcademicStandingModel.** After semester 2 Abebe has a term GPA of 1.80 and a CGPA of 1.95. The policy recommends `probation`, and the academic commission confirms it.

**DisciplinaryCaseModel.** In the middle of Semester 1, 2026, Abebe is suspended for two years (`minimumTermsOut: 4`, `termCounts: "yes"`). When the 2028 terms are added, he asks to return in Semester 1. The office approves, and the hold is released.

Sara broke a window. She is not suspended: she works 40 hours in the library (`outcome: "community_service"`) and goes on studying.

**ReadmissionRequestModel.** After failing in 2026 Semester 2, Abebe is suspended with `minimumTermsOut: 1`. When the 2027 terms are added, he asks to return in Semester 2, because MATH201 is given only then. The registrar approves.

**GraduationApplicationModel.** Hana applies to graduate in 2027 semester 2. The audit shows 180 of 180 credits and CGPA 3.45. Library and finance clear her, the senate approves, and conferral sets her enrollment to `completed`.

## Questions to decide

1. Do recognized credits ever count toward GPA? The default is no.
2. Which offices must clear a graduating student? The enum has department, library, finance, housing and registrar.
3. What are the CGPA limits for Distinction and Great Distinction? The policy now has a field for them (`graduationRules.distinctions`).
4. What are AASTU's readmission rules: terms to stay out, CGPA and number of returns? For comparison, [Addis Ababa University](https://transform.aau.edu.et/654746ce0bf66.pdf) (2023, Article 77) asks for at least one semester out in some cases, and a CGPA of 1.00, 1.50 or 1.75 depending on how far the student is. It calls these students dismissed; here a student who may come back is `suspended`.
5. Which penalties does AASTU's code of conduct have, is there a least length for some of them, how many days are there to appeal, and does a suspension start at once or only after the appeal?
