# Planned model implementation roadmap

Recorded: 2026-10-02; updated: 2026-12-22. Status: the schemas of all batches (1-13)
are implemented and registered; controllers and services are not. Each batch's
design is in `designs/`. The text below is the original plan, so parts of it
still describe batches 4-13 as future work. Existing schemas requiring changes are marked **enhance**
inside the implementation sequence; supporting models listed as reused do not
require a planned schema change in that batch.

The detailed registration requirement is tracked as
[REG-001: Student registration and enrollment](tasks/REGISTRATION_AND_ENROLLMENT.md).
It covers two separate processes: initial admission/registration and recurring
academic-term/course registration.

The [batch 1 implemented design](designs/BATCH_01_ACADEMIC_FOUNDATION.md) records
the calendar, term, course, course-version, and curriculum-enhancement fields and
indexes. Its four new models and curriculum enhancement are registered. The
[controller contracts](designs/BATCH_01_CONTROLLER_CONTRACTS.md) document later
validation/versioning work; controllers and live migrations remain unimplemented.

The [batch 2 implemented design](designs/BATCH_02_ACADEMIC_POLICIES.md) records
grading-scale/policy versions and the exact policy pins added to enrollment and
placement. The [batch 2 controller/service implementation
plan](designs/BATCH_02_CONTROLLER_CONTRACTS.md) retains publication, scope,
versioning, approvals, historical assignment and later GPA/result obligations.
These documents are the runtime implementation reference; schemas alone do
not enforce those business rules.

The [batch 3 implemented design](designs/BATCH_03_REGISTRATION_CAMPAIGNS.md)
records shared typed forms, campaign windows and embedded review teams. Its
[controller/service plan](designs/BATCH_03_CONTROLLER_CONTRACTS.md) saves exact
publication approval, organizational-unit authorization, transactional round-robin assignment,
task claims, backlog/recovery and migration obligations. WorkflowInstanceModel
and WorkflowTaskModel are enhanced for optional group routing; definitions and
permission groups remain unchanged.

The teaching and assessment requirements are tracked as
[EL-001: E-learning and online assessment](tasks/ELEARNING_AND_ONLINE_ASSESSMENT.md).
They include course materials, marked/non-marked activities, shared test/exam/quiz
question banks, timed attempts, mixed automatic/manual grading, and controlled
release of results and feedback.

## Implementation order

| Batch | Topic                                                                       | Models to implement or enhance, in order                                                                                                                                          | Supporting models/data to reuse                                                                                                                                                                               |
| ----- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | Academic calendar, courses, and curriculum contents (schemas implemented)   | AcademicYearModel -> AcademicTermModel -> CourseModel -> CourseVersionModel -> **CurriculumVersionModel (enhanced)**                                                              | ProgramModel, AcademicLevelModel, StudyModeModel, organization/campus catalogs                                                                                                                                |
| 2     | Academic policies and grading scales (schemas implemented)                  | GradingScaleVersionModel -> AcademicPolicyVersionModel -> **StudentProgramEnrollmentModel (enhanced)** -> **StudentProgramPlacementModel (enhanced)**                             | Programs, curriculum versions, study modes , enrollment/placement history                                                                                                                                     |
| 3     | Registration campaigns and shared dynamic forms (schemas implemented)       | **FormDefinitionModel (enhanced)** -> **FormSubmissionModel (enhanced)** -> RegistrationCampaignModel -> **WorkflowInstanceModel (enhanced)** -> **WorkflowTaskModel (enhanced)** | CohortModel, StudyModeModel, AcademicLevelModel, WorkflowDefinitionModel, UserPositionModel, memberships and permissions                                                                                      |
| 4     | New-student admission, initial registration, and registration exceptions    | AdmissionApplicationModel -> InitialStudentRegistrationModel -> RegistrationExceptionRequestModel                                                                                 | RegistrationCampaignModel; PersonModel, UserModel, StudentModel, StudentIdentifierModel, StudentEnrollmentGroupModel, StudentProgramEnrollmentModel, StudentProgramPlacementModel; shared forms and workflows |
| 5     | Course delivery, class groups, teaching, and advising                       | StudentClassGroupModel -> CourseOfferingModel -> TeachingAssignmentModel -> StudentAdvisingAssignmentModel                                                                        | UserPositionModel for eligible appointments; CohortModel, campus/unit, course and curriculum versions                                                                                                         |
| 6     | Periodic registration, course selection, add/drop, and registration slips   | StudentTermRegistrationModel -> CourseSelectionRequestModel -> StudentCourseRegistrationModel -> **IssuedDocumentModel (enhance: registration slips)**                            | RegistrationExceptionRequestModel, campaigns, policy versions, class groups, advisor assignments, forms, workflows, and LetterHeaderFooterVersionModel                                                        |
| 7     | Timetables and attendance                                                   | LearningSpaceModel -> TimetableEntryModel -> ClassSessionModel -> AttendanceRecordModel                                                                                           | Course offerings, teaching assignments, class groups, student course registrations                                                                                                                            |
| 8A    | E-learning course environment and materials                                 | ELearningCourseModel -> CourseTeachingPlanModel -> CourseLearningMaterialModel                                                                                                    | CourseOfferingModel, TeachingAssignmentModel, StudentCourseRegistrationModel, identities/permissions and notifications                                                                                        |
| 8B    | Question banks, assessment definition, and publication                      | QuestionBankModel -> QuestionModel -> AssessmentSchemeVersionModel -> AssessmentModel -> AssessmentVersionModel -> StudentAssessmentAssignmentModel          | E-learning course, teaching assignments, class groups, enrolled students, grading/policy versions, workflows if approval is required                                                                          |
| 8C    | Attempts, responses, grading, and academic results                          | AssessmentAttemptModel -> StudentAssessmentResponseModel -> AssessmentGradingRecordModel -> AssessmentResultModel -> CourseResultModel                                            | Published assessment/question/scheme versions, grading scales, policy versions, course registrations                                                                                                          |
| 9     | Grade report submission and grade appeals                                   | GradeReportSubmissionModel -> GradeChangeRequestModel                                                                                                                             | Existing workflow models and versioned CourseResultModel; approved result history must be preserved                                                                                                           |
| 10    | Academic standing, credit recognition, graduation, and service restrictions | StudentHoldModel -> AcademicCreditRecognitionModel -> StudentAcademicStandingModel -> DisciplinaryCaseModel -> ReadmissionRequestModel -> GraduationApplicationModel                                                                  | Program enrollments, curriculum/policy versions, approved results, workflows                                                                                                                                  |
| 11    | Transcript formatting and document issuance history                         | TranscriptFormatVersionModel -> DocumentIssuanceRequestModel -> IssuedDocumentRenderModel -> **IssuedDocumentModel (enhance: transcripts and render history)**                    | Existing LetterHeaderFooterVersionModel, DocumentRevocationModel, signatures, registration-slip and academic snapshots                                                                                        |
| 12    | Fees and financial records                                                  | FeeScheduleVersionModel -> StudentInvoiceModel -> PaymentModel -> StudentAccountTransactionModel                                                                                  | Student/enrollment references, campaigns, holds, workflows, documents                                                                                                                                         |
| 13    | Housing and other student services                                          | HousingRoomModel -> HousingApplicationModel -> HousingAllocationModel -> StudentServiceRequestModel                                                                               | Organization units, student/enrollment references, forms, workflows, notifications                                                                                                                            |
| 14    | Financial policies, cost sharing, and certificates (models and services implemented) | FinancialPolicyVersionModel -> FinancialPolicyChangeRequestModel -> StudentCostSharingAccountModel -> StudentServiceChoiceModel -> StudentServiceCostModel -> StudentAllowancePaymentModel -> CertificateDecisionModel -> SponsorModel -> StudentSponsorshipModel | Fee schedules, invoices, payments, ledger, term registration, housing allocations, graduation applications, issued documents |

Within each row, implement from left to right. Batch 8 runs 8A, then 8B, then
8C. The original roadmap contains 52 new models and six distinct existing
models requiring enhancement. The approved batch 3 expands existing-model work
to eight by adding WorkflowInstanceModel and WorkflowTaskModel enhancements.
The approved registration-exception addition in batch 4 increases the roadmap
to 53 new models. RegistrationExceptionRequestModel is implemented once in
batch 4 and reused in batch 6; it is not a second model or a completed schema.
Batches 1-3 have implemented seven new models and seven existing-model
enhancements, leaving 46 new models and one distinct existing-model enhancement
planned. IssuedDocumentModel appears twice because its
registration-slip changes belong to batch 6 and its transcript/render-history
changes belong to batch 11. It is the same model in both batches.

AssessmentSchemeVersionModel is placed in 8B so marked assessment configuration
can reference its scoring components before assessments are published.

### Existing-model enhancement scope within the batches

| Batch | Existing model                              | Planned changes                                                                                                                                                                                                                                                                                                             |
| ----- | ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | CurriculumVersionModel (implemented)        | Exact required course versions with receiving-curriculum local credit hours, mandatory major/compulsory or supporting/common categories, all-required flat prerequisites/corequisites, stage-completion requirements, and keyless relative semester/term study sequence; no anyOf, electives, ECTS, or course-to-period key |
| 2     | StudentProgramEnrollmentModel (implemented) | academicPolicyVersionId pins the admission/enrollment policy; add tenant/policy/status lookup without term-specific limits or standing fields                                                                                                                                                                               |
| 2     | StudentProgramPlacementModel (implemented)  | academicPolicyVersionId explicitly pins the resolved stage policy, even if inherited; add tenant/policy/status lookup alongside existing history                                                                                                                                                                            |
| 3     | FormDefinitionModel (implemented)           | Required multilingual labels/names, stable choice values/labels, configured constraints, publication/predecessor metadata; published-content protection remains controller work                                                                                                                                             |
| 3     | FormSubmissionModel (implemented)           | Typed answers pinned to definition/field keys, previousSubmissionId; preserve reason and attachmentEvidence                                                                                                                                                                                                                 |
| 3     | WorkflowInstanceModel (implemented)         | Optional campaign/window/group assignment context, assignment sequence/time; preserve statuses and idempotency                                                                                                                                                                                                              |
| 3     | WorkflowTaskModel (implemented)             | Group inbox and claimed-position references; preserve assignee membership and one task per required step                                                                                                                                                                                                                    |
| 6     | IssuedDocumentModel                         | Term-registration/academic-period linkage and finalized course/credit snapshot for registration slips, using the existing QR revision mechanism                                                                                                                                                                             |
| 11    | IssuedDocumentModel                         | Transcript-format and issuance-request linkage, historical academic/grading-policy snapshots, and integration with per-generation render records                                                                                                                                                                            |

Batches 1-3 are complete at schema level: seven new models and seven
existing-model enhancements. Batch 4 is the next design batch. Runtime
controllers/services remain planned under the saved batch 1-3 contracts.
Dependencies can be designed early
when required: for example, a financial clearance requirement depends on fees
and holds, and retaining every registration-slip PDF depends on the planned
IssuedDocumentRenderModel. A feature must not claim to enforce a module that has
not yet been implemented.

## Registration model responsibilities

### Approved addition: individual registration exceptions (batch 4)

Design RegistrationExceptionRequestModel for missed application, initial
registration, and periodic registration windows. Reuse it in batch 6. The
normal campaign window remains closed; approval grants only the named person
a bounded registration opportunity for the specified campaign/window and,
for existing students, the specific program enrollment.

Planned fields: tenantId, campaignId, campaignWindowId (embedded window ID),
personId, admissionApplicationId where applicable, targetEnrollmentId for
existing students, reason, attachmentEvidence (direct upload paths), requested
and approved opening/closing dates, workflowDefinitionId, workflowInstanceId,
status (draft/pending/approved/rejected/cancelled), createdBy and timestamps.
Final field names/indexes remain subject to batch 4 schema design.

The exception has its own approval workflow, separate from normal admission
or registration review. An applicant or authorized administrator may initiate
it, including on behalf of an unavailable person. Tenant/identity, applicable
subject references, approved dates, cancellation and expiration must be checked
by controllers; approved status alone never grants indefinite access.
Existing approvals, prerequisites, credit limits and other registration rules
remain in force. Do not reopen the window for everyone, automatically enroll
the person, or apply an exception to all of their concurrent programs.
Preserve workflow decisions and prevent duplicate registration on retries.

| Model                                                               | Responsibility                                                                                                                                                                                                                                                                                                                                                  |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RegistrationCampaignModel                                           | A tenant-owned, timed opportunity with a declared initial or periodic purpose. It identifies eligible intakes, study modes, academic levels/programs, publication conditions, registration windows, form versions, and applicable workflow definitions. Periodic campaigns identify the actual AcademicTerm.                                                    |
| AdmissionApplicationModel                                           | An applicant's application to an initial campaign, its choices, supporting form submission, and admission decision. It does not require an existing StudentModel profile.                                                                                                                                                                                       |
| InitialStudentRegistrationModel                                     | Completion of the admitted applicant's first registration: identity checks, accepted program, required registration steps, approval, and references to the resulting student/enrollment records. An admission decision and completed registration remain distinct events.                                                                                       |
| StudentClassGroupModel                                              | A program/study-stage class or section for a defined academic period, such as fourth-year Electrical Engineering, Class A. Cohort identifies an intake; it does not replace this class grouping.                                                                                                                                                                |
| StudentAdvisingAssignmentModel                                      | Assigns an eligible UserPosition appointment to a student enrollment, class group, or cohort for a defined scope and time. One advisor can have assignments to multiple sections.                                                                                                                                                                               |
| StudentTermRegistrationModel                                        | One program enrollment's registration in an academic term. It carries its campaign, applicable curriculum/placement/policy, class-group reference, effective credit limit, form submission, approval/finalization state, and eventual slip linkage. It does not replace StudentProgramEnrollmentModel.                                                          |
| CourseSelectionRequestModel                                         | A versioned proposal for customized initial course selection or add/drop changes. It contains the proposed resulting course load, requested additions/removals, advisor routing, supporting answers, and workflow reference. Resubmissions preserve previous attempts and decisions.                                                                            |
| StudentCourseRegistrationModel                                      | An actual course offering/attempt that becomes enrolled after the relevant registration approvals. Pending choices do not create an approved enrollment. Pin the applicable curriculum version/requirement ID and its awarded local credit hours for history. Its design must support concurrent degrees without duplicating one shared course attempt's marks. |
| AcademicPolicyVersionModel                                          | Versioned credit-load and registration rules as structured configuration. StudentTermRegistrationModel records the effective limit and any approved exception for that enrollment/term. A standalone CreditLimitModel is not planned initially.                                                                                                                 |
| FormDefinitionModel / FormSubmissionModel                           | Implemented shared versioned questions and typed answers for both initial and periodic registration, retaining reason/evidence. Validation and publication/answer immutability remain service work.                                                                                                                                                             |
| WorkflowDefinitionModel / WorkflowInstanceModel / WorkflowTaskModel | Existing approval structure, request instance, actual assignee, decision, and feedback. A separate AdvisorReviewModel or RegistrationWorkflowModel is not planned.                                                                                                                                                                                              |
| IssuedDocumentModel / LetterHeaderFooterVersionModel                | Reused for a registration slip issued from finalized enrolled courses and an immutable registration snapshot. A separate RegistrationSlipModel is not planned initially.                                                                                                                                                                                        |

## E-learning and assessment model responsibilities

| Model                            | Responsibility                                                                                                                                                                                                                                          |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ELearningCourseModel             | Learning workspace for an actual CourseOffering, identifying the course/version, academic term, instructors, sections, and enrolled participants through existing delivery/registration records. It does not create a second academic course identity.  |
| CourseTeachingPlanModel          | Planned topics, learning outcomes, teaching activities, and their sequence for delivery.                                                                                                                                                                |
| CourseLearningMaterialModel      | Reading materials, course notes, documents, links, and other resources with publication/availability and direct file paths where relevant.                                                                                                              |
| QuestionBankModel                | Tenant-owned collection of reusable questions with explicit course/department/instructor access.                                                                                                                                                        |
| QuestionModel                    | Versioned question content in one language (questionLang), type/configuration, answer method (system or paper), options where relevant, private answer-key/rubric data, an examiner-only reference answer, and reusable bank ownership. Published revisions are preserved; different question formats use this shared model.                               |
| AssessmentModel                  | Stable course activity identifying an assignment, test, examination, quiz, practice assessment, or another supported purpose.                                                                                                                           |
| AssessmentVersionModel           | Immutable published instructions, selected question revisions/task prompts, scoring, deadline/time/attempt rules, marked/non-marked contribution settings, and result visibility policy. It can be online, on paper, or hybrid. |
| StudentAssessmentAssignmentModel | Assignment of a published assessment version to a particular enrolled student, including availability, due date/time allowance, attempt limits, and approved individual overrides. Group publication can produce assignments for the intended students. Records absence. |
| AssessmentAttemptModel           | One student's attempt or assignment submission against a specific assignment/version, including start/submission timing and the actual question selection/order used. Keeps the script number and scans of a paper answer sheet. |
| StudentAssessmentResponseModel   | A student's saved/submitted answer to one question or task slot in an attempt, including typed responses and direct submission-file paths. Marks answers that are on paper. |
| AssessmentGradingRecordModel     | Automatic or manual scoring of a response, the applicable scorer/key/rubric version, awarded marks, grader attribution, feedback, and correction history. Records who typed a paper mark. |
| AssessmentResultModel            | Aggregated attempt result with maximum/awarded marks, pending-manual-review state, finalization, and release information. Practice results can exist without contributing to the course grade.                                                          |
| AssessmentSchemeVersionModel     | Versioned course assessment components, weights, attempt-selection rules, rounding, and permitted grade contributions.                                                                                                                                  |
| CourseResultModel                | Finalized/versioned academic course result for an enrolled course attempt, calculated from contributing assessment results and the applicable grading scale.                                                                                            |

Assignments, tests, examinations, quizzes, and practice assessments are capabilities
of the shared AssessmentModel/AssessmentVersionModel structure. A separate model
per activity kind or question format is not planned. Assignment submission uses
AssessmentAttemptModel and StudentAssessmentResponseModel; grading and feedback
use AssessmentGradingRecordModel and AssessmentResultModel.

This replaces the earlier proposed roadmap names CourseContentModel,
AssessmentSubmissionModel, and AssessmentScoreModel with the more explicit
learning-material, attempt/response, and grading/result responsibilities above.
Those earlier names were planned only; no existing model files are migrated here.

## Shared design requirements

- Every academic record and campaign must enforce tenant ownership and reference
  the appropriate program enrollment, campus/unit, academic period, and versions.
- Support academic calendars with two semesters, three terms, summer periods,
  or other configured arrangements. Do not hardcode two registrations per year.
- Course content and assessment rules must come from pinned versions. Awarded
  credits come from the receiving curriculum's pinned requirement, not a global
  CourseVersion value. Policy changes must not rewrite already approved
  registrations or historical grades.
- Published assessments and question revisions are immutable. Each attempt pins
  its selected questions, scoring rules, order, and actual timing limits.
- Assessment access follows enrolled course registrations and authorized teaching
  assignments. Private answer keys and grading-only data are not part of student
  question payloads.
- An assessment can mix automatic and manual grading. Its total remains
  provisional until all required grading completes. Non-marked work can return
  practice feedback/scores but is excluded from official grade aggregation.
- Question-type extension uses validated configuration and approved adapters.
  A new database type label alone cannot implement a new renderer or auto-grader.
- Assessment result/feedback release is distinct from grading completion. Only
  approved official course-result changes trigger replacement of affected
  academic documents; practice scores do not alter official transcripts.
- Preserve one Person and account for a person studying and teaching. Teaching
  and advising assignments reference eligible UserPosition appointments.
- Advisor review follows the actual assigned advisor, with an explicit rule for
  overlapping student/class/cohort assignments and authorized substitution.
- Published forms and submitted answers retain their version relationship.
  Edited questions must not reinterpret historical submissions.
- Registration actions are retriable without duplicate profiles, enrollments,
  course registrations, or documents. Capacity and credit-limit checks apply
  again at finalization, including simultaneous requests.
- Registration approval, course enrollment, and slip generation are distinct
  events. A slip is issued only after enrollment succeeds; PDF generation
  failure must allow retry without duplicating registrations.
- Use the existing workflow engine. A rejected instance remains rejected;
  revisions/resubmissions create new instances linked to the new request attempt.
- Keep header/footer versions, grading-scale versions, transcript body-format
  versions, QR revision rules, and individual PDF history in the document work.
- Notifications, audit logs, permissions, and import provenance reuse existing
  models. New academic targets are added to the import catalog/executor after
  their schemas and service contracts are agreed.

Names, detailed fields, indexes, lifecycle enums, embedded structures, and exact
workflow bindings for remaining batches will be finalized during each design
batch. Batches 1-3 schemas are implemented with local credit hours only. Removing
studyPeriodKey means they do not assign requirements to planned study periods;
batches 5/6 must explicitly design any automatic normal-term course selection.
This document records scope/dependencies, not implemented controllers, routes,
or UI.
