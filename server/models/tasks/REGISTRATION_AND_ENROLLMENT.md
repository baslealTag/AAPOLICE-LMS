# REG-001: Student registration and enrollment

Recorded: 2026-10-02.
Status: batches 1-3 supporting schemas implemented; admission/registration,
authorization and workflow runtime remain planned. Related roadmap:
[Model implementation plan](../IMPLEMENTATION_PLAN.md).

## Goal

Support initial registration for new university students and periodic registration
for already enrolled students as distinct processes. Both use the shared dynamic
form mechanism for additional questions and the existing approval workflow engine
where approvals are required.

Completed course registrations provide the enrolled-course context for the
learning resources and assessments planned in
[EL-001: E-learning and online assessment](ELEARNING_AND_ONLINE_ASSESSMENT.md).
Pending course choices do not grant enrolled-student access to those activities.

## Initial student registration

1. Authorized administrators create and publish a tenant-owned registration
   campaign for new applicants/students.
2. Campaigns support one or more intakes, study modes, academic levels, eligible
   programs/campuses, and timed registration periods. These reference the existing
   academic catalogs rather than unrestricted labels.
3. Administrators attach a published FormDefinition version containing the extra
   questions required for the campaign. Existing supported controls include text,
   description, number, date, boolean, select, multiselect, and file. Description
   blocks display instructions; they do not require an answer.
4. Applicants submit applications and required information without first needing
   a StudentModel profile. The application record and initial registration record
   distinguish an admission decision from completion of registration.
5. Completion links or creates the appropriate Person, account when applicable,
   tenant student profile, identifier, program enrollment, and initial placement.
   Repeated submissions/finalization attempts must not duplicate those records.
6. Any required admission, registration, or campaign-publication approvals use
   separately configured workflow definitions for that purpose and organization.

## Periodic registration for existing students

1. An existing student's program enrollment registers for a specific AcademicTerm.
   The applicable curriculum/placement determines the expected courses.
2. Support semester calendars with two normal periods per academic year and term
   calendars with three, plus configured additional periods. Campaigns and
   academic periods determine the windows; frequency is not hardcoded.
3. Periodic campaigns can collect extra questions through their own published
   FormDefinition version, with typed answers stored in the enhanced
   FormSubmissionModel schema; answer validation remains service work.
4. In the normal process, resolve the required course offerings, apply the
   applicable registration/enrollment policy, complete course enrollment, and
   generate a registration slip after successful finalization.
5. Students who need a customized load or add/drop follow a separate
   CourseSelectionRequest. It supports both a customized selection before initial
   term enrollment and a later amendment to already registered courses.
6. Enforce the maximum credit load applicable to the student/program enrollment
   and academic term. Use versioned policy plus a recorded effective limit and
   any approved individual exception. For add/drop, validate the total resulting
   load, not merely the newly added courses.
7. The student submits the selection to the assigned academic advisor. Rejection
   preserves the decision and feedback; the student revises and resubmits through
   a new request attempt and new workflow instance.
8. Advisor approval proceeds to the configured next approval/enrollment stages.
   An advisor's approval alone does not finalize enrollment when other approvals
   are required.
9. Apply additions/removals only after all required approvals. Finalization must
   recheck offering availability, prerequisites, conflicts where applicable,
   policy/credit limits, and eligibility before committing the changes.
10. Preserve the previous registration, request, approval, and slip history when
    an approved add/drop changes an existing registration.

## Advisor assignment and class groups

- StudentClassGroupModel represents a class/section and its study stage for an
  academic period, such as fourth-year Electrical Engineering, Class A.
- CohortModel continues to identify intake groups; class/section and intake are
  separate concepts.
- StudentAdvisingAssignmentModel can scope an advisor appointment to a student
  program enrollment, class group, or cohort with valid dates/period.
- An advisor may cover multiple sections through multiple scoped assignments.
- The advisor must hold an eligible, valid UserPositionModel appointment with
  advisingEligible set to yes. The workflow task resolves the actual account and
  authorized membership from that appointment; a matching organization unit
  alone does not authorize every staff member to approve.
- Selection submissions retain the advisor assignment used for routing. Define
  assignment precedence and reassignment behavior before implementation, so an
  overlap or mid-review advisor change cannot route a request ambiguously.

Example: Hana is registered in Electrical Engineering and belongs to fourth-year
Class A. Meron's advising-eligible appointment is assigned to both Class A and
Class B. Hana proposes courses totaling 22 credits against her effective 24-credit
limit. Meron rejects one course unsuitable for Hana's current progression. Hana revises the selection and
submits a new attempt; the old rejection remains recorded. Meron approves, then
the configured registrar stage approves. Course registrations are finalized and
the registration slip is issued from those actual enrolled courses.

## Shared dynamic forms

Batch 3 enhances FormDefinitionModel with required multilingual names/labels,
stable choice values and translated labels, constraints and publication history.
FormSubmissionModel retains reason/attachmentEvidence and now stores typed
answers linked to stable field keys and the exact form version, plus
previousSubmissionId for revisions. Keep standard admission
and registration fields in their domain records; extra campaign questions use the
shared form submission. Do not duplicate form-definition or answer models for
initial and periodic registration.

Controllers must validate answer types, allowed options/reference choices,
required questions, attachment rules, and campaign eligibility. Edits to questions
after publication produce a new form version and an explicit applicability rule;
already submitted answers continue to reference the original version.

## Workflow and slip reuse

Batch 3 stores per-window balanced_groups/direct/assigned_advisor assignment.
Balanced review teams are embedded in RegistrationCampaign windows and use
exact workflow definitions plus approverOrgUnitIds matched to each definition
step. Fixed position-ID rosters are removed; services resolve authorized staff
inside selected units. Groups sharing units also share eligible staff.
One request goes to one team; one authorized person handles each required
step. Publication approval remains separate. WorkflowInstance reviewContext and
WorkflowTask group/appointment fields retain the assignment without changing the
four instance statuses. Distribution, inbox authorization and claims are future
services under the [batch 3 controller plan](../designs/BATCH_03_CONTROLLER_CONTRACTS.md).

WorkflowDefinitionModel, WorkflowInstanceModel, and WorkflowTaskModel store the
approval configuration, actual request, and decisions. Campaign publication,
admission, initial registration, course selection, and final enrollment can use
different definitions. The assigned advisor review uses the existing task record;
there is no additional AdvisorReviewModel.

Retain the existing workflow statuses pending, in_progress, approved, and rejected.
A rejected workflow cannot be reset for resubmission; a new attempt starts a new
instance while preserving its predecessor.

Registration slips reuse IssuedDocumentModel with a registration-slip document
type, a future StudentTermRegistration link, course/credit snapshot, and applicable
LetterHeaderFooterVersion. Reprinting unchanged authenticated content retains its
QR credential; an approved change to slip content creates a replacement revision.
Issuance and regeneration must preserve the approved course list. The planned
IssuedDocumentRenderModel will provide individual PDF history when the shared
document infrastructure is designed. No standalone RegistrationSlipModel is
planned at this stage.

## Model mapping

### Individual missed-deadline exceptions (approved for batch 4)

Plan one RegistrationExceptionRequestModel, reused for periodic registration in
batch 6. Cover missed application deadlines, an admitted applicant's initial
registration, and an existing student's term registration. Link the campaign
and embedded window, named person, admission application where applicable, and
specific program enrollment for existing students. Capture reason, attachment
paths, requested/approved dates, separate approval definition/instance, status,
creator and timestamps. Statuses: draft, pending, approved, rejected, cancelled.

The student or authorized administrator may request the exception. Approval
permits only that person to register during the approved dates; the normal
window remains closed. Expiration is derived from approved dates. Normal
admission/registration approval workflows, eligibility and other policies
still apply. Final fields and indexes will be agreed in batch 4 design; this
records requirements, not an implemented authorization mechanism.

| Requirement                             | Planned model or existing-model enhancement                                                                                                                                                 |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Registration campaign and windows       | RegistrationCampaignModel implemented at schema level in batch 3; initial/periodic windows and embedded review groups; runtime publication/distribution remain planned                      |
| Dynamic form configuration and answers  | FormDefinitionModel/FormSubmissionModel enhanced in batch 3 with versioned multilingual choices, constraints and typed answers                                                              |
| Application and initial registration    | New AdmissionApplicationModel and InitialStudentRegistrationModel; reuse existing identities and student enrollment records                                                                 |
| Academic years and semesters/terms      | AcademicYearModel and AcademicTermModel plus enhanced CurriculumVersionModel are implemented at schema level in batch 1; runtime controllers remain planned                                 |
| Actual course offering                  | New CourseOfferingModel with course/version/term/section context                                                                                                                            |
| Periodic registration                   | New StudentTermRegistrationModel                                                                                                                                                            |
| Course choices and add/drop             | New CourseSelectionRequestModel with preserved submission attempts                                                                                                                          |
| Final enrolled course attempts          | New StudentCourseRegistrationModel                                                                                                                                                          |
| Credit limits and individual exceptions | AcademicPolicyVersionModel and GradingScaleVersionModel are implemented at schema level in batch 2; effective-limit/approved-exception data remains planned in StudentTermRegistrationModel |
| Class groups and advisor assignments    | New StudentClassGroupModel and StudentAdvisingAssignmentModel; reuse CohortModel and UserPositionModel                                                                                      |
| Advisor and other approvals             | Reuse WorkflowDefinitionModel; WorkflowInstanceModel/WorkflowTaskModel enhanced for optional group routing in batch 3; actual advisor assignment and executor remain future work            |
| Registration slip                       | Enhance/reuse IssuedDocumentModel and LetterHeaderFooterVersionModel; later IssuedDocumentRenderModel                                                                                       |

## Acceptance criteria for future implementation

Batch 3 schemas now exist for campaigns, typed forms and embedded review groups.
Batch 4/6 subject records must retain campaign/window/form/instance references
and awaiting-assignment retry state when no team is qualified. Schema cursor
storage is not a running round-robin dispatcher. Advisor routing must use the
actual advising assignment from batch 5 rather than balancing mandatory advisor
reviews among unrelated teams.

Batch 2's policy pin fields exist on both admission and placement records. The
[saved controller contracts](../designs/BATCH_02_CONTROLLER_CONTRACTS.md) define
scope/date resolution, publication, tenant checks and exception workflow rules.
Future term registrations must pin the actual stage policy and retain approved
term-specific credit limits/exceptions. Existing legacy admission imports do
not yet resolve the new policy field; targets/handlers must be enhanced with the
shared validators before enabling this for imported registrations.

Batch 1 stores local credit hours only and omits studyPeriodKey. Its curriculum
requirements are a whole-curriculum checklist, not a normal semester's preset
course load. Batches 5/6 must design an explicit course-to-period/default-course
selection before implementing automatic normal registration. Do not infer
recommended courses from array order or the student's intake year. Future
registrations must pin curriculumVersionId, requirements.\_id, and the receiving
enrollment's approved credits, including separate applications for shared
attempts across concurrent degrees.

- [ ] Initial and periodic campaigns have distinct eligibility and record flows.
- [ ] Campaigns support multiple intakes, study modes, and academic levels.
- [ ] Campaign windows and published form versions govern valid submissions.
- [ ] Approved individual exceptions permit only their named person, relevant
      enrollment and campaign window during the approved dates, with a separate
      exception workflow; rejection, cancellation or expiry grants no access.
- [ ] Administrators can request an exception on behalf of an unavailable person
      without bypassing normal admission/registration approvals or duplicating
      registration records.
- [ ] Dynamic answers are persisted and validated against their original form.
- [ ] Initial registration creates/reuses student and enrollment records safely.
- [ ] Semester and three-term curricula map to configured actual academic periods.
- [ ] Normal registration enrolls the applicable course load and produces a slip.
- [ ] Customized/add-drop selection enforces the student's resulting credit limit.
- [ ] An advisor can cover Class A and Class B, with unambiguous task routing.
- [ ] Rejection allows revision/resubmission without erasing prior decisions.
- [ ] Advisor approval proceeds to all configured remaining approval stages.
- [ ] Course enrollment occurs only after the required workflow completes.
- [ ] Enrollment retries and concurrent requests cannot duplicate records or bypass
      credit/capacity checks.
- [ ] Finalized registration slips reflect actual enrolled courses and preserve
      replacement/reprint history as the document infrastructure is implemented.
- [ ] Concurrent program enrollments, tenant permissions, and academic history
      remain independently traceable.

## Details to settle during schema design

Applicant authentication/onboarding, advisor
assignment precedence and substitution, allowed cross-program course credit,
credit-limit exception authority, enrollment approval stages, and payment/hold
requirements need concrete policy choices before their fields and service
contracts are finalized. These do not block recording this planned task.

Approved batch 3 campaign version/edit and review-team rules are now recorded in
the design/controller contracts: published content is protected, material changes
create approved revisions, operational cursor/pause actions are guarded, and
submitted requests keep original references. Runtime recovery and applicant
ownership still require the later domain/service designs above.
