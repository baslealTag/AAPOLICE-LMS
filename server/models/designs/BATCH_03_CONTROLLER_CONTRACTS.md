# Batch 3 future controller and service implementation plan

Recorded: 2026-10-05. These are implementation contracts, not implemented
controllers/routes, a workflow executor or a registration UI. See the
[implemented schema design/example](BATCH_03_REGISTRATION_CAMPAIGNS.md) and
[roadmap](../IMPLEMENTATION_PLAN.md).

## Phase 1: common security, validation and history

- Derive tenant/actor from trusted context and scope reads, updates, populations
  and uploads. Public campaign browsing exposes only approved public information,
  never private submissions, review-unit configuration, permission data or distribution cursor.
- Validate actual ownership of forms, workflows, cohorts, units, modes, positions,
  memberships and import batches. AcademicLevelModel is global; validate allowed
  program levels rather than a nonexistent level tenantId. ObjectId refs alone
  are not foreign-key or authorization guarantees.
- Enforce allowlists for root and nested fields in all routes/imports/direct
  updates. Validate business-required multilingual data, enums, dates and finite
  numbers. runValidators alone does not enforce cross-record rules.
- Keep status, publishedAt, sequence numbers, assignedAt, generated subjectType,
  idempotencyKey and authoritative task routing out of unrestricted client input.
- Use \_\_v guards for edits/claims/decisions and increment on direct mutations.
  optimisticConcurrency covers document save(), not arbitrary update queries.
- Audit material edits, publication, assignment, pause/resume, claims, substitution
  and decisions. No updatedBy. Use appropriate private-data redaction.
- Published form/campaign content and submitted answers are protected through
  services. Configure new revisions for material changes; keep old references.
  Cursor increments and acceptNewAssignments are narrowly authorized operational
  exceptions, not permission to edit published unit selections/routes/questions.

## Phase 2: form operations

Suggested operations:

| Operation                                     | Responsibilities                                                                            |
| --------------------------------------------- | ------------------------------------------------------------------------------------------- |
| createFormDraft / updateFormDraft             | Required multilingual name/questions, generated stable keys, compatible options/constraints |
| cloneFormVersion                              | Same tenant/code, guarded next version, predecessor, preserved question meanings            |
| publishFormVersion / retireFormVersion        | Complete validation, publication audit, immutable history and used-form protection          |
| getFormDefinition / listFormVersions          | Exact version reads; safe public question payload where authorized                          |
| saveFormSubmissionDraft                       | Owner-checked partial answers to the exact allowed definition                               |
| submitFormSubmission                          | Final answer/required/upload checks and protected submittedAt/status                        |
| reviseFormSubmission / withdrawFormSubmission | Authorized new revision/withdrawal consistent with owner request lifecycle                  |

Form validation:

- Keys unique, nonblank, stable and safe as identifiers. Generate them in the UI
  or service; do not expose database paths. Reject unknown/duplicate answer keys.
- Select/multiselect choices use unique stable values and bilingual labels.
  Non-select types must not carry unused choice configuration. A description
  block displays instructions, cannot require an answer and accepts no answer.
- Validate only compatible constraints: finite ordered numeric bounds, valid
  date intervals, integer length/file limits and an approved MIME allowlist.
  Absent allowedMimeTypes means the service's safe upload policy, not every type.
- For each answer, accept the correct one value shape; empty default arrays do
  not constitute another supplied value. Boolean false and numeric zero are valid.
  No coercion of textual yes/no to Boolean answers. Explicitly define whether
  date questions mean calendar dates or instants in the renderer/controller.
- Select values must exist in the pinned definition, multiselect must be unique,
  files must be uploaded/owned and privately accessible in the right tenant/request.
  Validate decoded content/MIME/size, not just filenames or browser metadata.
- Definition must be authorized for that campaign window and respondent. A
  submission with answers cannot omit definitionId. A support-only reason/evidence
  record may omit it. Do not duplicate identical files in evidence and answers.
- Do not automatically resolve a newer form by code; keep exact IDs. Publishing
  checks use published definitions; any continuing use of a retired pinned form
  needs explicit historical/approved-use policy.
- A form submission does not decide an application. Its status remains
  draft/submitted/withdrawn. After rejection, preserve the submitted answers and
  create a new attempt/submission where revision is needed; keep previousSubmissionId.
- Anonymous/public applicant access is not implied. Batch 4 must define verified
  applicant ownership/local onboarding or authorized staff-assisted submission
  without requiring a Student profile. submittedBy is respondent; createdBy is actor.

## Phase 3: campaign configuration and publication

Suggested operations:

| Operation                                 | Responsibilities                                                                     |
| ----------------------------------------- | ------------------------------------------------------------------------------------ |
| createCampaignDraft / updateCampaignDraft | Initial/periodic scopes, windows, exact forms/routes and authorized group units      |
| cloneCampaignVersion                      | New guarded revision/predecessor, new window/group IDs, reset server-managed cursors |
| requestCampaignPublication                | Freeze/validate configuration and create its idempotent publication instance         |
| publishApprovedCampaign                   | Verify approval for this exact revision, then publish atomically                     |
| closeCampaign / cancelCampaign            | Stop new submissions under approved policy without erasing pending requests/history  |
| pauseReviewGroup / resumeReviewGroup      | Audited operational availability, retain existing assignments                        |
| listEligibleCampaigns / getCampaign       | Tenant-safe scope/date filtering and least-privilege payloads                        |

Rules:

- initial windows may be application/initial_registration only; periodic windows
  may be term_registration/course_selection/add_drop only. Require valid named
  windows with opensAt < closesAt; submissions use [opensAt, closesAt).
- Require the actual same-tenant AcademicTerm for periodic campaigns; one campaign
  cannot quietly treat different regular/evening terms as the same term. Do not
  infer semester frequency, study year or course plan from intake or array order.
- Scope dimensions intersect. Verify valid program/level/mode/campus combinations
  and program-specific academic configuration. Periodic eligibility uses the
  effective placement program, not blindly the original entry Engineering program.
- targetEnrollmentId is periodic-only, same-tenant, compatible with scope/term
  and restricted to that one admission. Nonactive enrollment exceptions require
  institutional authorization, not an automatic bypass through a target ID.
- Initial cohorts describe intended intakes; applicants need not yet have student
  records. Cohort does not replace a class group or academic period.
- Publication route is distinct from student review routes. Require an authorized
  exact published definition with valid steps. Create its instance before
  publication, set campaign pending_approval, and bind approvalWorkflowInstanceId.
  Approved workflow must match tenant, definition, generated subject type and
  exact campaign revision ID. A random approved instance cannot authorize publication.
- While approval is pending, freeze approvable content. If changed, use a new
  revision/approval attempt rather than treating stale approval as valid. Any
  rejected campaign stays rejected in history; new revision uses a new instance.
- Publish only after complete approval. Publication does not open future windows
  early and does not create individual student review instances.
- Define controlled revision cutover/overlap rules before replacing a campaign.
  Existing submitted requests keep their original campaign/window/form/route.
  Pending reviews may continue after closing submission windows according to
  policy; closure alone is not rejection or cancellation of approved enrollments.

## Phase 4: reviewer configuration and balanced dispatch

For balanced_groups, require nonempty embedded groups, their exact published
definitions and complete stepAssignments. Parent workflowDefinitionId is unused
and should be omitted. For direct/assigned_advisor, use parent definition and
omit groups; a missing route is acceptable only for an explicitly permitted,
validated no-review stage, never an inferred automatic admission decision.

Every group's step numbers must exactly match its definition's required steps.
Require unique step entries and nonempty/deduplicated approverOrgUnitIds.
Resolve same-tenant active OrganizationUnitModel records and require the
selected unit to match definition.steps.orgunitId for that step. The current
definition has one approval unit per step; do not interpret additional IDs
as alternative approvers, extra required votes or descendant scope. Multiple
required units belong in successive definition steps, not an implicit rule
inside this list.

Remove fixed approverPositionIds from campaign groups. Resolve actual eligible
staff at runtime using selected unit, active account/membership, appointment
authority where applicable, effective dates, StaffAccess and permissions.
Unit membership, appointment title and translated role labels grant no approval
authority by themselves. Approved delegation requires explicit checks.

Groups selecting identical units share eligible staff; they are separate
request queues, not automatically separate personnel teams. Different unit
routes require compatible exact workflow definitions. Do not add fixed employee
pools back implicitly to simulate the removed position selector.

Groups must be qualified for the window's intended requests. Where academic
scopes/routes differ, use properly scoped campaigns/windows or explicit service
eligibility checks, not routing to an unauthorized department for equal numbers.
Treat organizationUnitId scope intentionally, never assume descendant permission.

Future allocation operation (dispatchRegistrationReview):

1. Persist/identify the submitted domain request and its attempt/idempotency key.
   That subject record is batch 4 or 6, not a stand-in FormSubmission alone.
2. Recheck published campaign, open window, request scope, mode and form pin.
3. Read qualified groups in stable approved array order. Exclude paused groups
   and groups without valid authority at required steps. Availability here means
   eligible appointments/access, not a guessed online presence indicator.
4. Obtain the next safe nonnegative integer assignment sequence. For unchanged
   qualified groups, select sequence modulo qualified-group count. Counts differ
   by at most one over a fixed set of eligible groups; pauses/scope changes can alter
   historical totals. This is count balancing, not least-pending/fastest-team routing.
5. In one transaction, advance the correct embedded window cursor, pin the group,
   create the instance/context, first task and domain-request link. Guard window,
   campaign and operational revision against concurrent pause/content changes.
   Couple cursor advancement to successful idempotent assignment: duplicate retry,
   conflict or rolled-back failure must not consume another allocation.
6. On transient transaction/version conflict, retry safely. Unique workflow
   idempotency index is retained, but alone does not make all these writes atomic.

MongoDB transactions require a replica set/sharded deployment. Standalone
deployment needs a separately designed durable recoverable allocation operation;
never claim that a counter update plus a later insert is atomic. The schema tests
use a standalone isolated server and explicit fixtures, not a production dispatcher.

If no group qualifies, retain the domain request as submitted/awaiting assignment
with a receipt and retriable dispatcher state designed in batch 4/6. Do not lose
it, invent a fifth workflow status, create an instance without a valid route,
or automatically approve/reject the student. Backlog/retry fields and indexes
belong to those future domain models; no new queue collection is added here.

assigned_advisor resolves the student's actual valid advising assignment and
advisingEligible appointment in batch 5, then follows the exact review route.
Do not substitute round-robin teams for that required advisor. Other registration,
underload/overload and enrollment approvals may remain separate stages/workflows;
one advisor decision is not necessarily final enrollment.

## Phase 5: task inbox, claim and decision services

Suggested operations: listMyReviewTasks, claimReviewTask, decideReviewTask,
releaseOrReassignReviewTask (authorized operational recovery), getReviewHistory.

- Copy reviewGroupId from the instance into tasks; never accept it from an
  untrusted body or allow mismatch. Resolve original campaign/window/group by
  pinned IDs. Embedded groups are not permission GroupModel records.
- A pending group task may be unclaimed. Show it only to currently authorized
  staff in that group's selected unit for that step; public campaign access and
  same-unit membership alone do not reveal applicant data.
- Check position/actor/membership authority and then atomically claim only an
  unassigned pending task. Set assignedMembershipId and assignedPositionId
  together with guarded revision. One winner; other callers receive a conflict.
- Recheck current authority on decision, required evidence, assignment ownership,
  pending task/current instance step and document policy. Atomically guard the
  decision and next-step/instance transition. No double approvals or task creation.
- Preserve one task per instance/step. All approvals are sequential and required;
  any rejection rejects the instance. No approval from every group or every
  pool member is required. Approving step 1 changes instance to in_progress
  while later steps remain; final approval sets approved/completedAt.
- Preserve claim/assignment changes and reasons in AuditLog. Losing eligibility
  needs controlled release/reassignment/delegation, not silent authorization reuse.
  Do not reroute a partly decided instance to a different group's approval plan.
- Document operational recovery if a selected unit has no eligible approvers;
  never bypass a required step. Shared high-level signatories remain a bottleneck
  if institutional policy requires them personally; no automatic delegation or
  batch approval is implemented by group balancing.

## Deployment and acceptance checklist

No live migration, syncIndexes or seed publication is run by this batch.

- [ ] Review legacy FormDefinition names/labels for both required languages.
- [ ] Convert String options to approved {value,label} objects through reviewed
      structural migration, preserving exact values/keys/IDs and historical meaning.
      Do not rely on Mongoose to invent labels. Material changes use new versions.
- [ ] Update form consumers/renderers to the new option shape; older API clients
      need a deliberate adapter/version rollout, not silent shape changes.
- [ ] Leave support-only old submissions valid with empty answers; do not invent
      missing answers, ownership or approvals. Existing generic workflows may
      omit new review context and task routing fields.
- [ ] Build new campaign indexes and added form/workflow indexes after reviewing
      duplicates. Preserve all existing unique/history indexes.
- [ ] Test publication rejection, immutable content, safe version allocation,
      cutover, dates, initial/periodic compatibility and individual late campaigns.
- [ ] Test typed required answers (including false/zero), option membership,
      constraints, private uploads, unknown fields and cross-tenant ownership.
- [ ] Test equal-count allocation, pauses, no-group backlog, parallel submissions,
      idempotency, rollback/crash recovery and stable original routing.
- [ ] Test authorized group inboxes, concurrent claims/decisions, invalid unit permissions, expired appointments,
      delegations, evidence rules, step progression and controlled reassignment.
- [ ] Design applicant/registration subject records with routing/backlog state
      in batch 4/6; resolve advisor assignments in batch 5.
- [ ] Enhance import targets/executor handlers using the same shared validators
      only after services exist. Provenance fields do not register a new handler.

Current tests validate schema structure and isolated DB primitives. They do not
implement or certify the future authorization, routing or registration engine.
