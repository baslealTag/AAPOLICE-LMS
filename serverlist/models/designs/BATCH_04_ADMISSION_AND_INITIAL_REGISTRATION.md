**Purpose Of The Model (AdmissionApplicationModel):** is one person's application to one initial campaign window: their ranked program choices, qualifications, extra form answers, review workflow and admission decision.

**Purpose Of The Model (InitialStudentRegistrationModel):** is an admitted applicant completing first registration: identity check, required steps, approval, and the Student, identifier, enrollment and placement records it creates or links.

**Purpose Of The Model (RegistrationExceptionRequestModel):** is a request that lets one named person register late in one missed campaign window, during approved dates, with its own approval workflow.

# Batch 4: admission, initial registration and registration exceptions

Status: **proposed design, 2026-12-14. Not yet agreed or implemented.**
Three new models, in order: AdmissionApplicationModel ->
InitialStudentRegistrationModel -> RegistrationExceptionRequestModel. No
existing schema changes are proposed. If agreed, the catalog grows from 54 to
57 models.

See the [roadmap](../IMPLEMENTATION_PLAN.md), the
[REG-001 requirement](../tasks/REGISTRATION_AND_ENROLLMENT.md) and the
[batch 3 design](BATCH_03_REGISTRATION_CAMPAIGNS.md). Like the earlier batches,
schemas store configuration and history only. They do not admit applicants,
distribute reviews, create students, grant exceptions or open windows. Future
services do that.

## Model responsibilities

| Model                             | What it stores                                                                                                      |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| AdmissionApplicationModel         | One person's application to one initial campaign window: ranked choices, qualifications, answers, review and decision |
| InitialStudentRegistrationModel   | An admitted applicant completing first registration: identity check, required steps, approval, resulting records     |
| RegistrationExceptionRequestModel | A named person's request for a bounded late opportunity in one campaign window, with its own approval workflow       |
| PersonModel / UserModel (reused)  | Applicant identity and login; reused, never duplicated, when the applicant later becomes a student                   |
| Student / identifier / enrollment / placement (reused) | Created or linked only when initial registration is finalized                                     |
| FormSubmissionModel (reused)      | Extra campaign answers; standard fields below stay in the domain records                                              |
| WorkflowInstance / WorkflowTask (reused) | Review requests and decisions, routed with batch 3 reviewContext                                              |

Admission decision and completed registration stay two distinct events and two
records. An application can be admitted and never registered.

## Shared conventions (same as batches 1-3)

- tenantId -> OrganizationModel on every record, taken from trusted context.
- multilingualRequired / multilingualOptional from `utils/Language/multilingual`.
- yes/no String enums instead of Booleans, matching existing models.
- createdBy -> UserModel, timestamps, optimisticConcurrency. No updatedBy.
- sourceSystem / externalId / importBatchId for import provenance, with the
  usual partial unique index where both source fields are Strings.
- Status, numbers, sequence/assignment fields, idempotency keys and result
  links are system-managed, never accepted from unrestricted client input.

## Open decision: applicant identity

PersonModel requires name, phone, Fayda number, email, gender and birth date.
**Proposal:** an applicant creates (or signs in to) a UserModel account linked
to a PersonModel before submitting. The service finds an existing Person by
Fayda number or email and pushes the tenant into tenantIds instead of creating
a new row, as the PersonModel comment already describes. The application then
references personId and applicantUserId.

The alternative, storing an unverified applicant snapshot on the application
and creating Person only at registration, avoids Person rows for rejected
applicants but duplicates identity fields. This design assumes the proposal;
confirm before schemas are written.

## AdmissionApplicationModel fields

| Field                          | Meaning                                                                                       |
| ------------------------------ | --------------------------------------------------------------------------------------------- |
| tenantId                       | Owning OrganizationModel                                                                      |
| applicationNumber              | Trimmed system-generated number, unique per tenant                                            |
| campaignId                     | Exact RegistrationCampaignModel revision; controller-required purpose initial                 |
| campaignWindowId               | Embedded application window ObjectId (no ref)                                                 |
| registrationExceptionRequestId | Approved RegistrationExceptionRequestModel when submitted outside the normal window           |
| personId                       | PersonModel applicant                                                                         |
| applicantUserId                | UserModel account that owns the application                                                   |
| submittedOnBehalfBy            | UserModel staff actor when an administrator files for the applicant                           |
| cohortId                       | CohortModel intake applied for; must be in the campaign scope                                 |
| choices                        | Embedded ranked choices, default []                                                           |
| qualifications                 | Embedded prior-education records, default []                                                  |
| formSubmissionId               | FormSubmissionModel with the window's exact form answers                                      |
| reviewAssignment               | Singleton (no \_id): state, attempt count, last attempt time and failure reason               |
| workflowDefinitionId           | Exact WorkflowDefinitionModel route actually used                                             |
| workflowInstanceId             | WorkflowInstanceModel review request                                                          |
| decision                       | Singleton (no \_id), see below                                                                |
| status                         | draft / submitted / under_review / admitted / waitlisted / rejected / withdrawn / cancelled   |
| current                        | yes / no, default yes; no once superseded by a resubmission                                    |
| previousApplicationId          | Earlier AdmissionApplicationModel attempt in the same campaign                                |
| submittedAt / withdrawnAt      | Dates set by services                                                                         |
| sourceSystem / externalId / importBatchId | Import provenance                                                                  |
| createdBy / createdAt / updatedAt / \_\_v | Actor, timestamps and optimistic revision                                          |

### choices[]

Each choice has an automatic \_id (so the decision can name it), preference
(Number, 1 = first choice), programId -> ProgramModel, academicLevelId ->
AcademicLevelModel, studyModeId -> StudyModeModel and campusId ->
OrganizationUnitModel. Every value must fall inside the campaign's nonempty
scope dimensions and be a valid academic combination; controllers check this.
Preferences are unique within one application. The campaign's own form does not
replace these fields: program/mode/campus choices are catalog references, not
free-text answers.

### qualifications[]

No \_id. type (secondary_certificate / national_exam / diploma / degree /
other), institutionName (multilingualOptional), referenceNumber (trimmed
String, such as an exam registration number), score (Number), maximumScore
(Number), completedAt (Date) and documentPaths (trimmed String[], default [],
private upload paths). Exact admission scoring rules belong to the admission
policy, not this schema.

### reviewAssignment

state: not_required / awaiting_assignment / assigned, default
awaiting_assignment; attempts (Number, default 0); lastAttemptAt (Date);
lastFailureReason (trimmed String). This keeps the retry state REG-001 asks for
when no balanced group currently accepts assignments. A submitted application
with no team stays submitted and visible to administrators; it is never
auto-approved.

### decision

outcome: none / admitted / waitlisted / rejected, default none.
admittedChoiceId (embedded choice ObjectId), decidedAt, decidedBy (UserModel),
note (multilingualOptional), offerExpiresAt (Date), applicantResponse:
pending / accepted / declined, default pending, and respondedAt. outcome mirrors
the final workflow result; the workflow task keeps the reviewer's actual
decision and feedback. Only an admitted application whose applicant accepted
the offer can start initial registration.

### Lifecycle and resubmission

draft -> submitted -> under_review -> admitted / waitlisted / rejected.
withdrawn is applicant-initiated; cancelled is administrative. A waitlisted
application can later become admitted through an audited decision. A rejected
workflow is never reset: a permitted resubmission creates a new application with
previousApplicationId, a new form submission and a new workflow instance, and
the old record gets current = no.

## InitialStudentRegistrationModel fields

| Field                          | Meaning                                                                                 |
| ------------------------------ | --------------------------------------------------------------------------------------- |
| tenantId                       | Owning OrganizationModel                                                                |
| admissionApplicationId         | The admitted, accepted AdmissionApplicationModel                                        |
| campaignId                     | Same campaign revision as the application                                               |
| campaignWindowId               | Embedded initial_registration window ObjectId                                           |
| registrationExceptionRequestId | Approved exception when registering after the window closed                             |
| personId / userId              | PersonModel and UserModel copied from the application                                   |
| placement                      | Singleton (no \_id): the accepted academic placement, pinned at approval                |
| identityVerification           | Singleton (no \_id), see below                                                          |
| steps                          | Embedded required registration steps, default []                                        |
| formSubmissionId               | FormSubmissionModel for this window's extra questions                                   |
| reviewAssignment               | Same singleton shape as the application                                                 |
| workflowDefinitionId / workflowInstanceId | Registration approval route and request                                     |
| result                         | Singleton (no \_id): the records created or reused at finalization                      |
| finalization                   | Singleton (no \_id): idempotency and retry state                                        |
| status                         | draft / submitted / under_review / approved / finalizing / completed / rejected / cancelled |
| current                        | yes / no, default yes                                                                   |
| previousRegistrationId         | Earlier attempt for the same application                                                |
| submittedAt / completedAt      | Dates set by services                                                                   |
| sourceSystem / externalId / importBatchId | Import provenance                                                   |
| createdBy / createdAt / updatedAt / \_\_v | Actor, timestamps and optimistic revision                           |

### placement

programId, academicLevelId, studyModeId, campusId, cohortId,
curriculumVersionId, academicPolicyVersionId, pathwayVersionId and
enrollmentGroupId. Program, level, mode and campus copy the admitted choice.
Curriculum, policy and pathway versions are resolved by the batch 2 rules when
registration is approved, then copied unchanged into the new enrollment and
first placement. Later policy changes do not rewrite them.

### identityVerification

status: pending / verified / failed, default pending; method: fayda /
document / in_person; verifiedAt; verifiedBy (UserModel); documentPaths
(trimmed String[], default []); note (multilingualOptional). Fayda verification
also sets PersonModel.faydaVerifiedAt through the identity service.

### steps[]

No \_id. code (trimmed lowercase, unique within the record), name
(multilingualRequired), required (yes/no, default yes), status: pending /
completed / waived / not_applicable, default pending; completedAt;
completedBy (UserModel); note (multilingualOptional). Examples: document
check, medical form, photo capture, orientation. The required list is copied
from campaign/policy configuration when the record is created, so changing the
configuration later does not alter a registration already in progress.
Financial clearance waits for batch 12 and must not be claimed before then.

### result

studentId -> StudentModel, studentIdentifierId -> StudentIdentifierModel,
enrollmentId -> StudentProgramEnrollmentModel, placementId ->
StudentProgramPlacementModel, tenantMembershipId -> TenantMembershipModel.
reusedStudent: yes/no records whether an existing tenant student profile (for
example a returning or second-degree student) was linked instead of created.

### finalization

idempotencyKey (system-generated String), attempts (Number, default 0),
lastAttemptAt, lastError (trimmed String), finalizedAt, finalizedBy.
Finalization runs in one MongoDB transaction: find-or-create the Student by
the existing unique tenant/person index, create the identifier, enrollment
(status admitted, policy pins copied) and first placement, then write result
and status completed. A retry with the same key returns the stored result and
never duplicates records.

## RegistrationExceptionRequestModel fields

| Field                          | Meaning                                                                                  |
| ------------------------------ | ---------------------------------------------------------------------------------------- |
| tenantId                       | Owning OrganizationModel                                                                 |
| requestNumber                  | System-generated, unique per tenant                                                      |
| exceptionType                  | application / initial_registration / term_registration; must match the window purpose    |
| campaignId / campaignWindowId  | Exact campaign revision and embedded window that was missed                              |
| personId                       | PersonModel the exception is for; it never applies to anyone else                        |
| admissionApplicationId         | Required for initial_registration                                                         |
| targetEnrollmentId             | StudentProgramEnrollmentModel, required for term_registration; one program only          |
| requestedBy                    | UserModel actor, either the person or an authorized administrator                        |
| onBehalfOf                     | yes / no, default no; yes when staff filed it for an unavailable person                  |
| reason                         | multilingualRequired explanation                                                         |
| attachmentEvidence             | Trimmed String[], default []; private upload paths                                       |
| requestedOpensAt / requestedClosesAt | Requested opportunity, UTC instants                                                |
| approvedOpensAt / approvedClosesAt   | Approved opportunity, set only by the approval service                             |
| workflowDefinitionId / workflowInstanceId | Separate exception approval route and request                               |
| status                         | draft / pending / approved / rejected / cancelled, default draft                         |
| usage                          | Singleton (no \_id): usedAt and the subject record it opened (subjectType, subjectId)    |
| cancelledAt / cancelledBy / cancellationReason | Cancellation audit                                                      |
| createdBy / createdAt / updatedAt / \_\_v | Actor, timestamps and optimistic revision                                     |

There is no expired status. Expiry is derived: an approved exception is usable
only while now is in [approvedOpensAt, approvedClosesAt). Approved status alone
grants nothing. The exception opens the window for this one person, and for
term registration only for the one target enrollment. It does not skip the
normal admission or registration review, eligibility, prerequisites, credit
limits or any other policy.

usage records the record it was used to create (for example the
AdmissionApplication). Proposed rule: one exception opens one submission; a
second late submission needs a new exception. Confirm this rule.

term_registration exceptions are stored now but used in batch 6, when
StudentTermRegistrationModel exists. Until then the service must reject them.

## Indexes

- Application: unique tenant/applicationNumber; partial unique
  tenant/campaign/person where current = yes (one live application per person per
  campaign revision); tenant/campaign/window/status/submittedAt descending;
  tenant/person/createdAt descending; tenant/applicantUser; tenant/cohort/status;
  tenant/"choices.programId"/status; tenant/"reviewAssignment.state"/status for
  the retry queue; partial unique tenant/workflowInstanceId for ObjectIds;
  tenant/previousApplicationId; source provenance partial unique.
- Initial registration: partial unique tenant/admissionApplication where
  current = yes; partial unique tenant/"finalization.idempotencyKey" for Strings;
  partial unique tenant/"result.enrollmentId" for ObjectIds;
  tenant/campaign/window/status; tenant/person; tenant/"placement.programId"/status;
  tenant/"reviewAssignment.state"/status; partial unique tenant/workflowInstanceId;
  source provenance partial unique.
- Exception: unique tenant/requestNumber; tenant/person/campaign/window/status;
  tenant/campaign/window/status/approvedClosesAt; tenant/targetEnrollment/status;
  tenant/admissionApplication; partial unique tenant/workflowInstanceId.
- One array field per compound index, as in batch 3, to avoid parallel-array
  errors. No existing index is changed.

## WorkflowInstance subject types

Review instances use subjectType "AdmissionApplicationModel",
"InitialStudentRegistrationModel" or "RegistrationExceptionRequestModel" with
the record \_id as subjectId, and batch 3 reviewContext for campaign, window and
group. Exception approval uses its own definition, never the campaign's
student-review groups unless policy explicitly chooses the same route.

## Real-life example: Hana, continued from batch 3

Symbolic IDs stand for ObjectIds.

### 1. Hana applies

```js
// AdmissionApplicationModel
{
  _id: hanaApplicationId, tenantId: universityId, applicationNumber: "APP-2027-000184",
  campaignId: campaignV1Id, campaignWindowId: applicationWindowId,
  personId: hanaPersonId, applicantUserId: hanaUserId, cohortId: engineering2027CohortId,
  choices: [
    { _id: choice1Id, preference: 1, programId: electricalId, academicLevelId: undergraduateId, studyModeId: regularId, campusId: mainCampusId },
    { _id: choice2Id, preference: 2, programId: civilId, academicLevelId: undergraduateId, studyModeId: regularId, campusId: mainCampusId }
  ],
  qualifications: [{ type: "national_exam", referenceNumber: "NE-2026-55120", score: 512, maximumScore: 600, completedAt: "2026-07-20", documentPaths: ["private/applications/184/result.pdf"] }],
  formSubmissionId: hanaAnswersId,
  reviewAssignment: { state: "assigned", attempts: 1, lastAttemptAt: "2027-05-03T09:00:00Z" },
  workflowDefinitionId: applicationReviewV1Id, workflowInstanceId: hanaReviewInstanceId,
  decision: { outcome: "none", applicantResponse: "pending" },
  status: "under_review", current: "yes", submittedAt: "2027-05-03T09:00:00Z", createdBy: hanaUserId
}
```

### 2. Team A approves and Hana accepts

After both workflow steps approve, the service sets decision.outcome admitted,
admittedChoiceId choice1Id (Electrical), offerExpiresAt 2027-07-15, status
admitted. Hana accepts on 2027-06-20, so applicantResponse becomes accepted.

### 3. Meron misses the window

Meron was in hospital until 2027-06-05, after the application window closed.
The registrar files an exception on her behalf.

```js
// RegistrationExceptionRequestModel
{
  tenantId: universityId, requestNumber: "EXC-2027-000007", exceptionType: "application",
  campaignId: campaignV1Id, campaignWindowId: applicationWindowId, personId: meronPersonId,
  requestedBy: registrarUserId, onBehalfOf: "yes",
  reason: { en: "Hospitalised during the application window", am: "በማመልከቻ ጊዜው ሆስፒታል ነበረች" },
  attachmentEvidence: ["private/exceptions/7/medical-letter.pdf"],
  requestedOpensAt: "2027-06-06T00:00:00Z", requestedClosesAt: "2027-06-13T00:00:00Z",
  approvedOpensAt: "2027-06-06T00:00:00Z", approvedClosesAt: "2027-06-10T00:00:00Z",
  workflowDefinitionId: exceptionApprovalV1Id, workflowInstanceId: meronExceptionInstanceId,
  status: "approved", createdBy: registrarUserId
}
```

Meron can apply from 6 to 10 June only. Her application carries
registrationExceptionRequestId and still goes through normal Team review. No
one else can apply, and the window itself stays closed.

### 4. Hana registers

```js
// InitialStudentRegistrationModel, after finalization
{
  tenantId: universityId, admissionApplicationId: hanaApplicationId,
  campaignId: campaignV1Id, campaignWindowId: initialRegistrationWindowId,
  personId: hanaPersonId, userId: hanaUserId,
  placement: { programId: electricalId, academicLevelId: undergraduateId, studyModeId: regularId, campusId: mainCampusId,
    cohortId: engineering2027CohortId, curriculumVersionId: eeCurriculumV3Id, academicPolicyVersionId: ugPolicyV2Id },
  identityVerification: { status: "verified", method: "fayda", verifiedAt: "2027-09-02T08:30:00Z", verifiedBy: officerId },
  steps: [
    { code: "document_check", name: { en: "Original documents", am: "ዋና ሰነዶች" }, required: "yes", status: "completed", completedAt: "2027-09-02T08:40:00Z", completedBy: officerId },
    { code: "photo", name: { en: "Student photo", am: "የተማሪ ፎቶ" }, required: "yes", status: "completed", completedAt: "2027-09-02T08:45:00Z", completedBy: officerId }
  ],
  workflowDefinitionId: initialRegistrationReviewV1Id, workflowInstanceId: hanaRegInstanceId,
  result: { studentId: hanaStudentId, studentIdentifierId: hanaIdentifierId, enrollmentId: hanaEnrollmentId, placementId: hanaPlacementId, reusedStudent: "no" },
  finalization: { idempotencyKey: systemGeneratedKey, attempts: 1, finalizedAt: "2027-09-02T09:00:00Z", finalizedBy: systemActorId },
  status: "completed", current: "yes", createdBy: hanaUserId
}
```

If the server crashed after creating the Student but before writing result,
the transaction rolls back; a retry with the same idempotencyKey either
completes the whole set or returns the stored result.

## Out of scope for batch 4

Class groups and advisors (batch 5), term and course registration (batch 6),
holds and financial clearance (batches 10 and 12), and admission letters as
IssuedDocuments (document work in batch 11) are not designed here.

## Decisions needed before writing schemas

1. Applicant identity: Person + User before applying (proposed), or a snapshot
   on the application until registration.
2. Exception usage: one exception opens one submission (proposed), or any
   number of submissions during the approved dates.
3. Qualification types: is national_exam / secondary_certificate / diploma /
   degree / other the right starting list for AASTU?
4. Should a waitlisted application be able to move to admitted automatically
   when a seat frees, or always through a new reviewer decision (proposed:
   reviewer decision)?
