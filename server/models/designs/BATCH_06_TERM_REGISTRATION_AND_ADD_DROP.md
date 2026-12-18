**Purpose Of The Model (StudentTermRegistrationModel):** is one program enrollment registering for one actual term, with its pinned curriculum and policy, class group, credit limit and approval.

**Purpose Of The Model (CourseSelectionRequestModel):** is one attempt at a customized course load or an add/drop change, with the full resulting load and the advisor it was routed to.

**Purpose Of The Model (StudentCourseRegistrationModel):** is one actual enrolled course attempt in an offering, with the credits it counts toward each program enrollment.

**Purpose Of The Model (IssuedDocumentModel (enhanced)):** now also stores registration slips, linked to the term registration with a snapshot of the enrolled courses and credits.

# Batch 6: term registration, course selection, add/drop and slips

Status: **proposed design, 2026-12-14. Not yet agreed or implemented.**
Three new models, in order: StudentTermRegistrationModel ->
CourseSelectionRequestModel -> StudentCourseRegistrationModel, then an
enhancement of IssuedDocumentModel for registration slips. Depends on batches
2-5. Catalog after batches 4-6: 64 models.

Conventions are as in [batch 4](BATCH_04_ADMISSION_AND_INITIAL_REGISTRATION.md).
RegistrationExceptionRequestModel (batch 4) is reused for late term
registration; it is not a new model.

## Model responsibilities

| Model                           | What it stores                                                                                    |
| ------------------------------- | ------------------------------------------------------------------------------------------------- |
| StudentTermRegistrationModel    | One program enrollment registering for one actual term: pins, class group, credit limit, approval |
| CourseSelectionRequestModel     | One attempt at a customized load or an add/drop, with the full resulting load and advisor routing |
| StudentCourseRegistrationModel  | One actual enrolled course attempt in an offering, with credit applied per program enrollment     |
| IssuedDocumentModel (enhanced)  | Registration slip linked to the term registration with a typed course/credit snapshot             |

Registration approval, course enrollment and slip generation stay three
distinct events. A slip is issued only after enrollment succeeds.

## StudentTermRegistrationModel fields

| Field                          | Meaning                                                                                       |
| ------------------------------ | --------------------------------------------------------------------------------------------- |
| tenantId                       | Owning OrganizationModel                                                                      |
| enrollmentId / studentId       | StudentProgramEnrollmentModel registering, and its StudentModel                               |
| academicTermId                 | Actual AcademicTermModel                                                                      |
| campaignId / campaignWindowId  | Periodic RegistrationCampaign revision and term_registration window                           |
| registrationExceptionRequestId | Approved term_registration exception, when late                                               |
| placementId                    | StudentProgramPlacementModel active at registration                                           |
| curriculumVersionId            | From the placement, pinned                                                                    |
| academicPolicyVersionId        | Stage policy from the placement, pinned                                                       |
| classGroupId                   | StudentClassGroupModel for this term (also the group membership record)                       |
| registrationType               | normal / customized, default normal                                                           |
| creditLimit                    | Singleton (no \_id), see below                                                                |
| formSubmissionId               | Extra campaign answers                                                                        |
| reviewAssignment               | Same retry singleton as batch 4                                                               |
| workflowDefinitionId / workflowInstanceId | Term registration approval, when the campaign requires one                          |
| registeredCredits              | System-calculated sum of enrolled credits for this enrollment                                 |
| currentSlipDocumentId          | Current IssuedDocumentModel registration slip                                                 |
| finalization                   | Same idempotency singleton as batch 4                                                         |
| status                         | draft / submitted / under_review / approved / finalizing / registered / rejected / cancelled / withdrawn |
| current                        | yes / no, default yes                                                                         |
| previousRegistrationId         | Earlier attempt for the same enrollment and term                                              |
| submittedAt / registeredAt / withdrawnAt | Dates set by services                                                               |

### creditLimit

minimumCredits and maximumCredits copied from the pinned policy's
creditLoadRules; approvedMaximumCredits (Number, null when no exception);
exceptionType: none / underload / overload, default none;
exceptionWorkflowInstanceId (approval through the policy's underload/overload
definition); effectiveMaximumCredits (system-set: approved value or the policy
maximum). The policy changing later never rewrites this snapshot.

### Flows

- **normal:** after approval, the service enrolls the student in the open
  offerings planned for their class group (batch 5), checking capacity,
  prerequisites and the credit limit again at finalization, then issues the
  slip. Status becomes registered.
- **customized:** the student instead submits a CourseSelectionRequest
  (initial_custom). Courses are enrolled when that request is applied.
- **add/drop:** after registration, each change is a new CourseSelectionRequest
  (add_drop) against this registration.

Indexes: partial unique tenant/enrollment/term where current = yes;
tenant/term/status; tenant/classGroup/status; tenant/campaign/window/status;
tenant/student/term; tenant/"reviewAssignment.state"/status; partial unique
tenant/"finalization.idempotencyKey"; partial unique tenant/workflowInstanceId.

## CourseSelectionRequestModel fields

| Field                    | Meaning                                                                                |
| ------------------------ | -------------------------------------------------------------------------------------- |
| tenantId                 | Owning OrganizationModel                                                               |
| termRegistrationId       | StudentTermRegistrationModel being shaped or amended                                   |
| enrollmentId / academicTermId | Copied for indexing                                                               |
| requestType              | initial_custom / add_drop                                                              |
| campaignWindowId         | course_selection or add_drop window used                                               |
| attemptNumber            | 1, 2, ... per term registration and request type                                       |
| previousRequestId        | Rejected or withdrawn attempt this one revises                                         |
| additions                | Embedded, default []: courseOfferingId, curriculumVersionId, requirementId, credits    |
| removals                 | Embedded, default []: studentCourseRegistrationId, courseOfferingId, credits           |
| resultingLoad            | Embedded, default []: the full proposed course list after the change, same shape as additions plus existing registrations |
| resultingCredits         | System-calculated total of resultingLoad                                               |
| creditLimitSnapshot      | effectiveMaximumCredits and minimumCredits at submission                               |
| advisingAssignmentId     | StudentAdvisingAssignmentModel used for routing, pinned                                |
| advisorPositionId        | UserPositionModel of that advisor                                                      |
| reason                   | multilingualOptional student explanation                                               |
| formSubmissionId         | Window's extra answers                                                                 |
| workflowDefinitionId / workflowInstanceId | Advisor then registrar route                                           |
| status                   | draft / submitted / under_review / approved / rejected / withdrawn / applied / failed  |
| application              | Singleton (no \_id): idempotencyKey, appliedAt, appliedBy, failureReasons (String[])  |

All entries have no \_id. Credits come from the student's own pinned curriculum
requirement. The credit limit is checked against resultingCredits, never just
the added courses (REG-001).

**Lifecycle.** Rejected requests are never reopened: the student revises with
a new attempt (attemptNumber + 1, previousRequestId) and a new workflow
instance, so Meron's rejection stays recorded. Approval moves the request to
the configured next steps (for example registrar). After the final approval
the service applies it in one transaction, rechecking offering status,
capacity, prerequisites/corequisites, time conflicts once batch 7 exists, and
the limit. If any check fails, status becomes failed with reasons and nothing
changes; the student starts a new attempt. On success status becomes applied
and a replacement slip is issued.

Indexes: tenant/termRegistration/requestType/attemptNumber unique;
tenant/advisingAssignment/status (advisor inbox fallback); tenant/enrollment/
term/status; partial unique tenant/workflowInstanceId; partial unique
tenant/"application.idempotencyKey".

## StudentCourseRegistrationModel fields

| Field                  | Meaning                                                                                 |
| ---------------------- | --------------------------------------------------------------------------------------- |
| tenantId               | Owning OrganizationModel                                                                |
| studentId              | StudentModel (not the enrollment, so one attempt can serve two degrees)                 |
| courseOfferingId       | CourseOfferingModel                                                                     |
| courseId / courseVersionId / academicTermId | Copied from the offering for history and indexing                 |
| classGroupId           | Class group the student attends the offering with                                       |
| attemptNumber          | 1 for the first time this student takes the Course, 2 for a repeat, and so on           |
| creditApplications     | Embedded, see below                                                                     |
| source                 | normal / course_selection / administrative / import                                     |
| sourceRequestId        | CourseSelectionRequestModel that added it, when source is course_selection              |
| status                 | enrolled / dropped / withdrawn / completed / cancelled, default enrolled                |
| enrolledAt / droppedAt / withdrawnAt | Dates                                                                     |
| droppedByRequestId     | CourseSelectionRequestModel that removed it                                             |
| current                | yes / no; no once dropped, cancelled or replaced                                        |

### creditApplications

No \_id. enrollmentId, termRegistrationId, curriculumVersionId, requirementId,
credits, status: applied / removed. Normally one entry. When a student in two
concurrent programs takes one shared course, there is one course registration
with two applications, each with its own receiving-curriculum credits. Marks
exist once; each program counts them under its own rules.

Pending choices never create a record here; only an approved, applied change
does. Dropping keeps the record (status dropped, current no) so history and
the slip trail survive.

Indexes: partial unique tenant/student/offering where current = yes;
tenant/offering/status (class list); tenant/student/term/status;
tenant/"creditApplications.enrollmentId"/term; tenant/student/course/
attemptNumber; source provenance partial unique.

## IssuedDocumentModel enhancement (registration slips)

documentType "registration_slip". New optional fields:

- termRegistrationId -> StudentTermRegistrationModel
- academicTermId -> AcademicTermModel
- registrationSlip singleton (no \_id): finalizedAt, totalCredits and courses[]
  (no \_id) with studentCourseRegistrationId, courseCode, courseName
  (multilingualRequired), credits, sectionLabel.

The existing recordSnapshot stays for other document types. An add/drop
produces a new slip with replacesId pointing at the old one, which becomes
superseded, using the existing QR revision rules. Reprinting an unchanged slip
keeps its verification credential. Index: partial unique
tenant/termRegistrationId where status current and documentType
registration_slip; tenant/academicTerm/documentType/status.

## Example: Hana's year-4 registration

Hana registers in 2027 Semester 1, Class A, policy maximum 24 credits. She asks
for a customized load of 22 credits. Meron (pinned advisor) rejects attempt 1
because one course does not fit her progression. Hana submits attempt 2 with a
replacement course, still 22 credits. Meron approves, the registrar approves,
the service applies it: six StudentCourseRegistrations are created, offering
counters increase, the term registration becomes registered with
registeredCredits 22, and slip REG-2027-000931 is issued. In week 2 an add/drop
attempt adds a 3-credit course (25 total) and is rejected automatically as over
the limit unless an approved overload raised effectiveMaximumCredits.

## Decisions needed before writing schemas

1. Should a normal registration need a workflow approval, or finalize
   automatically when all checks pass (proposed: per campaign window)?
2. Over the limit: reject at submission (proposed) or allow submission and
   require overload approval in the same request?
3. Does dropping after a deadline become "withdrawn" (W grade later) rather
   than "dropped"? Proposed: yes, after the add/drop window closes.
