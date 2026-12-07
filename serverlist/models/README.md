# LIMS model design

This directory contains the administrative and initial academic schema foundation
for the multi-tenant university platform. The same identity and account records
support two interfaces:

- the public/student client, including authenticated student services; and
- the staff/admin client, from instructors through university leadership.

The portals are separated at the interface and authorization layers, not by
duplicating people or accounts.

Every model follows the project convention: import Mongoose, import multilingual
helpers when needed, define a timestamped schema, define indexes, register the
model, and export it. Import `server/models/index.js` when the full reference
catalog must be registered.

## Planned implementation work

The [model implementation roadmap](IMPLEMENTATION_PLAN.md) records the proposed
next batches and their dependencies, with existing-model enhancements placed
directly in the owning batch and models ordered within each batch.
[REG-001: Student registration and
enrollment](tasks/REGISTRATION_AND_ENROLLMENT.md) records campaign-based initial
registration and recurring semester/term registration, shared dynamic forms,
advisor-reviewed course selection/add/drop, credit limits, approval workflows,
and registration slips. [EL-001: E-learning and online
assessment](tasks/ELEARNING_AND_ONLINE_ASSESSMENT.md) records course materials, assignments,
tests/examinations/quizzes, extensible question banks/types, attempts, mixed
automatic/manual grading, feedback, and academic grade integration. These are
requirements. Batches 1-3 foundation schemas are implemented; the remaining
registration/e-learning schemas and runtime services are still planned.

Batch 4 now also plans RegistrationExceptionRequestModel for individually
approved late applications and initial/periodic registration. It will be reused
in batch 6. Requests retain a reason/evidence and a separate approval workflow;
approval grants a bounded opportunity to the named person and relevant program
enrollment without reopening the public window or bypassing normal approvals.
This is a roadmap addition only; no exception schema or controller exists yet.

## Batch 1 implemented academic foundation

The [detailed batch 1 design](designs/BATCH_01_ACADEMIC_FOUNDATION.md) specifies
the implemented fields, applicable lifecycle enums, indexes, historical rules,
and examples. Four new models are registered and CurriculumVersionModel is
enhanced. With batches 2 and 3 below, the catalog now contains 54 models. The [controller implementation
contracts](designs/BATCH_01_CONTROLLER_CONTRACTS.md) specify validation,
publication, versioning, transactions, tenant isolation, and future operations.
Those controllers are not implemented by the schema changes.

| Order | Model                              | Implemented responsibility and principal fields                                                                                                                                                                                                                                            |
| ----- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1     | AcademicYearModel                  | A tenant calendar/year with calendarCode, code, multilingual name, optional unit/study-mode/level scope, dates, and regularTermCount; no generic status                                                                                                                                    |
| 2     | AcademicTermModel                  | Actual dated period under the year, with code/name, regular/additional marker, regularTermNumber, and calendar events that use either one date or a date range; no sequence or generic status                                                                                              |
| 3     | CourseModel                        | Stable tenant course code, owning unit, currentVersionId, and active/retired lifecycle; complete courses are active immediately                                                                                                                                                            |
| 4     | CourseVersionModel                 | Exact historical title, description, contact hours, learning outcomes, direct syllabus file path, validity, predecessor, and active/retired lifecycle; no universal credit value                                                                                                           |
| 5     | CurriculumVersionModel enhancement | Preserve existing metadata; add curriculum series, academic-level/study-mode scope, planned study periods, exact-version required courses with receiving-program local credit hours and major/supporting classification, prerequisite/corequisite rules, and stage-completion requirements |

All five schemas use tenant ownership, createdBy, timestamps, optimistic
concurrency, and optional sourceSystem/externalId/importBatchId provenance.
Names use multilingualRequired and descriptions use multilingualOptional; media
fields store direct String paths. Business validation remains in controllers.

Actual AcademicTerms and relative curriculum study periods are separate: the
first semester in a calendar is not automatically a student's first study
semester. Terms sort by their actual start dates; regularTermNumber identifies
normal slots. The curriculum's studyPeriods.sequence is retained because a
relative progression plan cannot be ordered by real dates. Two-semester,
three-term, and additional summer periods are supported through configured
counts/records. AcademicYear and AcademicTerm omit draft/active/closed status:
current/past is date-derived, calendar completeness is validated before use,
and registration windows will be managed by the later RegistrationCampaignModel.
Each term event uses `hasDateRange: "yes"/"no"`: a single `date` when no, or
`startDate` and `endDate` when yes; future controllers must enforce the exclusive
shape. Events have no custom key; their automatic \_id identifies each entry.

Curricula reference exact CourseVersion IDs for academic content and store the
credit amount awarded by each receiving program on each requirement. One
Mechanical-owned Dynamics course/version can therefore carry 6 credit hours in
Mechanical and Electromechanical curricula, 4 in Electrical, and 3 in Civil.
All credits and completion totals mean local credit
hours. ECTS and the redundant creditBasis field are omitted for now.
CourseVersion stores no global creditHours or ectsCredits. Later course registrations/results
must preserve their applicable requirement and awarded credit snapshot so
curriculum revisions cannot rewrite academic history. The optional
CourseVersion.syllabusPath is a direct file-upload path to the versioned
syllabus, not a media-asset reference. Course and CourseVersion use only active
and retired states, with complete records created active; CurriculumVersion
still supports draft preparation before publication. Active
course/curriculum versions must be kept immutable by future services, and retired
versions remain available for already assigned students. Prerequisite lists
and required-course classifications are embedded in the curriculum rather than creating
extra models in this batch.

Credit differences alone do not require duplicate course-content versions. If
the receiving department actually teaches different content, outcomes, or
contact hours, its curriculum references the appropriate content version.
Credit-only changes create new receiving curriculum revisions. A shared attempt
used by concurrent degrees must retain separately approved credit applications
per enrollment/requirement; one universal credit snapshot cannot represent both
degrees. Each transcript uses its own application without duplicating the
underlying assessment marks or counting the same earned credits twice within
one curriculum. This is a constraint for the later registration/result designs,
not a new model implemented in batch 1.

The implemented arrays omit events.key, studyPeriods.key, requirements.key,
and studyPeriodKey. They retain automatic subdocument \_ids for reliable edits
and historical references. Requirements no longer map courses to planned study
periods. Actual term selection belongs to later delivery/registration work;
automatic normal-semester suggestions will require an explicit plan in that
future design, not an inference from this list's order.

All courses are mandatory. Each requirement now uses courseCategory with enum
values major_compulsory and supporting_common; supporting/common courses are
not optional. Dynamics may be major_compulsory and Communication Skills may be
supporting_common in a receiving curriculum. No category default is supplied:
future controllers/import services must assign it explicitly rather than
silently classifying historical records. requirementType, electiveGroups,
electiveGroupId, and requireElectiveGroups have been removed. The redundant
requireAllMandatoryCourses flag is also removed: completing all listed courses
is required, alongside completionRequirements.minimumCredits. That minimum is
an overall total, not an extra amount or a substitute for passing common courses.
Approved substitutions/recognition are governed by future academic policy.

corequisiteCourseIds lists CourseModel IDs that must accompany the course if
not already passed under approved policy. Example: Physics Laboratory lists
General Physics. A student without a prior approved pass must enroll in both
in the same semester; dropping General Physics while keeping the laboratory
must be blocked unless an approved exception applies. The dependency is
directional and evaluated against the final resulting load by future controllers.
An empty array means no co-requisites; these are distinct from prerequisites,
which normally must be completed before enrollment.

Prerequisites now use a flat requirements[].prerequisites array with courseId
and acceptedCourseVersionIds on each entry. Every listed course must be passed:
Mathematics I AND Physics I, not one or the other. prerequisiteGroups and anyOf
are removed. An empty prerequisite list means none are required. An empty
acceptedCourseVersionIds list permits any approved passed version of that
particular course; a nonempty list restricts acceptable versions, not which
required courses may be skipped. Future registration controllers must evaluate
all entries against approved results; schemas alone do not perform that check.

The CourseVersion contactHours and learningOutcomes arrays also retain the
user's removal of custom keys and now use automatic \_ids. Preserve entry IDs
when editing; active academic content changes still create new course versions.
The design's dated review
table records the final key removals, local-credit-only decision, and lifecycle
choices. Complete course/course-version records default to active. A syllabus
or outcome update creates a new CourseVersion and may update Course.currentVersionId;
it never rewrites the previous version or pinned curricula. An ownership/lifecycle
change affects CourseModel. A receiving-program credit change creates a new
CurriculumVersion instead of a new course-content version.

The curriculum schema index change retains the unique tenant/program/code
revision identifier and replaces tenant/program/version uniqueness with
tenant/program/seriesCode/version uniqueness. That permits different regular and
evening curriculum series in the same program. Implementation on stored data
needs a reviewed seriesCode backfill and database-index replacement; it does
not automatically follow from editing the schema.

## Batch 2 implemented academic policies and grading scales

Implemented on 2026-10-05. The [complete field design and connected
example](designs/BATCH_02_ACADEMIC_POLICIES.md) records all fields, defaults,
indexes, grade boundaries, policy scope, repeat handling and historical rules.
The [future controller/service implementation
plan](designs/BATCH_02_CONTROLLER_CONTRACTS.md) preserves the required validation,
publication, selection, concurrency, exception approvals and later GPA/result
work. These contracts are documentation, not implemented endpoints.

| Order | Model                                    | Changes                                                                                                                                                                                                                                                      |
| ----- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1     | GradingScaleVersionModel (new)           | Tenant/code/version family; multilingual name/description; maximum score/points; score rounding; numeric bands with labels, bounds, grade points and yes/no passing/GPA flags; special outcomes; validity/predecessor/lifecycle; provenance                  |
| 2     | AcademicPolicyVersionModel (new)         | Exact scale version; program/level/mode/campus scopes and responsible unit; credit-load bounds with underload/overload workflow references; registration flags; GPA repeat/rounding rules; standing/progression/graduation rules; version/history/provenance |
| 3     | StudentProgramEnrollmentModel (enhanced) | academicPolicyVersionId pins the admission-time policy; nonunique tenantId + academicPolicyVersionId + status index                                                                                                                                          |
| 4     | StudentProgramPlacementModel (enhanced)  | academicPolicyVersionId pins the actual resolved stage policy, even if inherited; the same new lookup index; existing active-placement uniqueness preserved                                                                                                  |

Batch 2 registered both new models; the catalog now contains 54 including batch 3. Existing fields and
indexes on enrollment and placement remain. No extra root policy/scale models,
updatedBy fields, ECTS, elective concepts or general BusinessRule are introduced.
Both new schemas use timestamps, optimistic concurrency, multilingualRequired
names, multilingualOptional descriptions, enum-backed operational states and
optional sourceSystem/externalId/importBatchId provenance. Business constraints
remain in future controllers/services, not custom schema validators.

Each new model stores a full revision. `code` identifies its stable family,
`version` identifies the academic revision, and its ObjectId is the exact pin.
Lifecycle is draft / active / retired, default draft; validity is inclusive
validFrom and exclusive validUntil. Published content must be immutable through
future services. Retirement stops new assignments, not historical retrieval or
approved teach-out. Publication does not automatically update student pins.

Numeric bands use inclusive minimumScore and exclusive maximumScore, except
the scale's final maximumScore is included. Example: 80-85 is A, 85-100 is A+;
85 belongs to A+ and 100 remains valid. scoreRounding applies once before band
lookup; default none means do not round. Example half_up/2 converts 84.999 to
85.00. Grade labels are configurable Strings, not enums. F may count toward GPA
with zero points while earning no passing credit. I/W can be non-GPA special
outcomes, not automatic numeric-score bands. Arrays have automatic Mongo \_ids;
singleton rule blocks have no \_id.

Policy scope intersects nonempty programIds, academicLevelIds, studyModeIds and
campusIds. Empty means unrestricted within the tenant, not unrestricted access.
organizationUnitId identifies the responsible unit, not an automatic recursive
scope. AcademicLevelModel is shared globally; other references need tenant
ownership checks. Ambiguous policy matches require explicit authorized selection.
Missing policy pins on legacy records must not silently use today's policy.

creditLoadRules are local credits per enrollment/term; an approved overload
ceiling does not itself grant approval. Individual effective limits/exceptions
will be recorded in StudentTermRegistration (batch 6). Registration flags do
not disable mandatory courses or all-required prerequisites. Standing rules
evaluate ascending priority, all conditions per rule, first match; no matching
rule or unavailable GPA needs review, and dismissal_review does not automatically
withdraw a student. Progression eligibility does not replace pathway approval.
Graduation checks also require the mandatory curriculum and an award destination.

repeatHandling defaults to latest: the latest eligible finalized attempt counts
even if worse. highest selects the best points; all counts every eligible
attempt. All results remain in history; repeated earned credits must not be
counted twice toward one requirement. GPA uses the selected results' receiving
credits and original points, with final quotient rounding only. GPA precision
defaults to 2 and roundingMode to half_up. Mixed point scales require explicit
approved conversion or separate totals. Calculation and actual standing/result
records are future batch 8C/10 work, not implemented by these schemas.

Example: Hana's Engineering admission pins policy V1 -> scale V1. Her Electrical
placement also explicitly pins its resolved policy. Publishing policy V2 does
not change either. An approved later placement may pin V2 while earlier records
remain V1. Curriculum still supplies each required course's credit hours; policy
and grading-scale changes do not regrade old transcripts through a newer scale.

## Batch 3 implemented registration campaigns and dynamic forms

Implemented on 2026-10-05. The [complete design and real-life
example](designs/BATCH_03_REGISTRATION_CAMPAIGNS.md) describes every new field,
reviewer assignment, schema relationship, index and version boundary. The
[future controller/service plan](designs/BATCH_03_CONTROLLER_CONTRACTS.md) saves
publication, validation, distribution, claims, authorization, recovery and
migration requirements. No registration endpoints, UI, dispatcher or workflow
executor are implemented by the schema changes.

| Order | Model                            | Implemented changes                                                                                                                                                                                                                  |
| ----- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1     | FormDefinitionModel (enhanced)   | Required multilingual name/labels, optional description/help text, stable choice value plus multilingual label objects, configured constraints, previousVersionId and publishedAt; retain all eight field types and Boolean required |
| 2     | FormSubmissionModel (enhanced)   | Typed answers matched by fieldKey to the exact definition; previousSubmissionId; preserve reason, attachmentEvidence and draft/submitted/withdrawn                                                                                   |
| 3     | RegistrationCampaignModel (new)  | Versioned initial/periodic campaign, catalog eligibility, term/individual targeting, timed windows, separate publication approval and per-window student-review assignment                                                           |
| 4     | WorkflowInstanceModel (enhanced) | Optional reviewContext with exact campaign/window/group IDs, assignment sequence and date; unchanged generic fields/four statuses                                                                                                    |
| 5     | WorkflowTaskModel (enhanced)     | Optional reviewGroupId for team inbox and assignedPositionId for claim authority; preserve membership, unit, decision fields and one-task-per-step index                                                                             |

Only one new collection is introduced (54 registered models total). Reviewer
groups are embedded within windows.reviewAssignment.groups. They are not
permission GroupModel records. WorkflowDefinitionModel and its steps remain
unchanged: steps.orgunitId and step define the required unit/order; each group's
stepAssignments.step and approverOrgUnitIds select the organizational units for
that same step, replacing fixed staff appointments. Controllers must validate
the selection against the exact workflow step's orgunitId and resolve eligible
staff through tenant/unit permissions. Multiple groups may reuse one definition,
but groups selecting identical units share their eligible staff pool rather
than define separate personnel teams. Group selectors do not override the
workflow's approval rules or authorize every unit member.

Assignment modes are balanced_groups, direct and assigned_advisor. Balanced
mode uses each group's workflowDefinitionId; direct/advisor mode uses the
parent reviewAssignment.workflowDefinitionId. Applications go to one team and
one reviewer per required step, not every team or every staff member. Example:
Hana -> A, Meron -> B, Sami -> C, next applicant -> A. With 30 equally eligible
applications and three unchanged teams, each receives 10. nextSequenceNumber
stores the server-managed cursor; a future transactional/idempotent dispatcher
performs the actual balancing. It balances assignment count, not review time.
acceptNewAssignments=no pauses new assignment without canceling existing tasks.

Campaign publication starts its own instance before publication and refers to
approvalWorkflowDefinitionId/approvalWorkflowInstanceId. A student's instance
starts after submission in an open published window and uses that window's
route. Publication approval is not student admission approval. Campaign status
is draft/pending_approval/published/closed/cancelled/rejected. Windows use
application/initial_registration for initial campaigns and
term_registration/course_selection/add_drop for periodic campaigns; controllers
enforce this compatibility. Dates are inclusive opensAt/exclusive closesAt UTC
instants, with no timeZone field. Periodic campaigns require an actual term.

Form options now separate stable value from translated label; labels/names use
multilingualRequired, optional descriptions/help use multilingualOptional.
Description controls display instructions only. Typed answers use textValue,
numberValue, dateValue, booleanValue, optionValue, optionValues or private
filePaths. False and zero are valid answers. Constraints are stored data to be
enforced by controllers, not custom Mongoose validators. reason and general
attachmentEvidence remain separate from question answers. No generic data field
returns, and submitted forms are not approved applications.

Published forms/unit selections/routes and submitted answers need controller-protected
immutability. Material changes create new IDs/versions; existing workflow
contexts keep their original campaign/window/group. Operational pauses/cursor
updates are guarded exceptions. A team task starts unclaimed; one authorized
reviewer claims it atomically and records membership plus appointment. Unit
membership or a role label alone does not authorize a decision. Optional new
workflow fields leave generic non-registration workflows usable.

The schema changes store these relationships, not the runtime engine.
Admission/application subjects and awaiting-assignment backlog are still batch 4,
actual advisor assignments batch 5, course selection/term enrollment/slips batch 6.
An advisor review must go to the assigned advisor, not a random balancing team.
Tenant/reference/permission checks, file rules, publication transitions,
transactional allocation and decisions remain in the saved controller plan.

## Scope and validation boundary

These models define storage types, relationships, timestamps, defaults, indexes,
and closed enums for lifecycle fields. Controllers and services remain responsible
for required business fields, tenant ownership, cross-record consistency, allowed
state transitions, authorization, file handling, password hashing, and import
validation.

An ObjectId reference is not a relational foreign-key constraint. A stored
`tenantId` also does not automatically scope a query. Every tenant operation must
take its tenant from trusted session context and apply it to reads and writes.

All fields named `status` now use an enum. This intentionally keeps lifecycle
values finite and prevents spelling variations such as `withdrew`,
`withdraw`, and `withdrawn` from becoming different database states.

`updatedBy` has been removed from every model. Timestamps still provide
`createdAt` and `updatedAt`. Actor attribution for material changes should be
written to `AuditLogModel`, including the actor,
subject, action, before/after information where appropriate, request/session
context, and outcome. `createdBy` remains where the originating actor is useful.

## Organization and tenant ownership

| Model                       | Responsibility                                                                                                                                 |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `OrganizationModel`         | University/organization tenant records and their organization relationships.                                                                   |
| `OrganizationUnitTypeModel` | Configurable types such as campus, college, department, school, and office.                                                                    |
| `OrganizationUnitModel`     | The hierarchy inside one tenant through `parentId` and `typeId`.                                                                               |
| `TenantMembershipModel`     | Connects one account to a tenant and, optionally, its student profile. Staff appointments belong to Person and do not require a login account. |

There is no `StructureModel`. Campuses, colleges, departments, and similar
structures are represented by typed `OrganizationUnitModel` records.

A Person may have memberships in more than one tenant. A tenant membership does
not derive access from `Organization.parentOrg`; cross-tenant access must always
be explicitly authorized.

`PersonModel.tenantIds` is an array of `OrganizationModel` IDs, following the
multi-organization identity idea in GIETEST/serveraastu. A single Person and
account can therefore be associated with two universities without being
copied. For example, if Hana teaches at University A and studies at University
B, her Person contains A and B; a University C identity search must not return
her. `UserModel` does not duplicate this array. Its `personId` links to the
Person, while `TenantMembershipModel` is the authoritative per-tenant link to
the account's optional student profile and membership lifecycle. Staff
appointments link directly to the Person within their tenant. The Person
array is a visibility key, not a role or permission grant.

The owning tenant is added to the Person when a tenant-affiliated student
profile or staff appointment is created. Import and membership services must
maintain this array from trusted tenant context, deduplicate IDs, and never
accept tenant IDs as an unrestricted browser or spreadsheet field. A Person
can exist before an account; importing
a student or staff appointment still adds the tenant to the Person. Tenant-facing
accounts must link to the correct Person before serving tenant identity data.
An inactive membership does not erase the tenant's historical person record;
removing a tenant from the Person array requires a separate, authorized
retention/privacy decision after checking remaining profiles and records.

The Person array does not enforce database security by itself. Every tenant
Person search, detail, update, populate, and aggregation must include the
trusted session tenant (for example,
`PersonModel.findOne({ _id: personId, tenantIds: tenantId })`). Tenant-scoped
account operations must join or verify `User.personId` against a Person with
that tenant and check the account's active TenantMembership for the same
tenant. Never return a User merely because its `_id` or linked Person's email
matches; apply tenant and access checks before returning identity data. A
cross-tenant duplicate email or identifier error must not reveal another
tenant's personal data. Existing Person records require a one-time tenant
backfill before tenant-scoped identity screens are enabled.

## Identity, student, and staff-appointment separation

| Model                           | Responsibility                                                                                                                                                                                                                                |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PersonModel`                   | The human being: tenant visibility IDs, multilingual name and title presentation, contacts, profile-picture path, Base64 signature, demographic fields, and person lifecycle.                                                                 |
| `UserModel`                     | The login account: person reference, password hash, account state, global super-admin flag, `hasChangedPwd`, lockout, password-change timestamp, and security-version fields. It does not store tenant IDs.                                   |
| `StudentModel`                  | The tenant-specific student identity for a Person. It contains neither a student number nor an academic status.                                                                                                                               |
| `StudentIdentifierModel`        | A student number assigned under a particular numbering policy and validity period.                                                                                                                                                            |
| `StudentEnrollmentGroupModel`   | Links related program enrollments, such as fast-track, integrated, dual-degree, joint-degree, or concurrent study.                                                                                                                            |
| `EnrollmentGroupTypeModel`      | Tenant-configurable reasons for linking enrollments, such as fast-track, dual-degree, or concurrent study.                                                                                                                                    |
| `StudentProgramEnrollmentModel` | One admission/enrollment in one Program, with its own identifier reference, dates, and status.                                                                                                                                                |
| `CohortModel`                   | Tenant-managed intake catalog with a stable code, display name, intake dates, and lifecycle.                                                                                                                                                  |
| `StudyModeModel`                | Tenant-managed study-mode catalog with a stable code, display name, description, and lifecycle.                                                                                                                                               |
| `ProgramPathwayVersionModel`    | A numbered, tenant-owned rule set for one decision point (current Program) within an entry Program. Future undecided choices use the applicable version at decision time.                                                                     |
| `ProgramPathwayModel`           | One permitted move within a specific pathway version, such as common Engineering to Electrical Engineering.                                                                                                                                   |
| `PathwayChoiceWindowModel`      | An approved, timed choice opportunity for cohorts or exactly one enrollment, with its offered pathway options embedded.                                                                                                                       |
| `StudentPathwayChoiceModel`     | One student's ranked preferences and approved or rejected outcome for a window; any later placement is recorded separately.                                                                                                                   |
| `StudentProgramPlacementModel`  | A dated, historical placement within one ProgramEnrollment: common entry, major, then specialization.                                                                                                                                         |
| `UserPositionModel`             | One tenant-specific staff appointment linked directly to a Person, including its organization unit, multilingual name/title, dates, status, course/advising eligibility, optional temporary-delegate marker/personnel, and import provenance. |

One Person may simultaneously have a Student profile and multiple staff appointments
in the same tenant. A User and TenantMembership can provide account access without
owning those appointments. This supports a postgraduate or PhD student who is also
a lecturer without creating two accounts. A staff import may create or match the
Person and create appointments before that Person has a User account. Staff permissions
are activated only through authorized staff access; being a student or holding an
appointment never grants staff authority by itself.

The deleted `PositionModel` and `StaffProfileModel` are not registered. The
revised `UserPositionModel` stores the appointment name and official title
directly. Its indexes now support:

- recent appointments for a Person within one tenant;
- current appointments in an organization unit;
- course-eligible and advising-eligible appointment lookups by tenant, status,
  and organization unit;
- active temporary appointments by delegated user, with end-date lookup;
- English appointment-name and official-title searches; and
- idempotent external imports through the unique
  `tenantId + sourceSystem + externalId` partial index, plus a **non-unique**
  `tenantId + sourceSystem + externalPersonId` lookup for multiple appointments
  from one external person.

No UserPosition index refers to the deleted `positionId` or `staffProfileId`.
`isPrimary` has been removed. A staff member may hold multiple active
appointments without one being designated as the primary appointment.
`assignmentFunctions` is absent. `courseEligible` and `advisingEligible` are
independent `"yes" | "no"` fields, both defaulting to `"no"`. They identify
appointments that may be selected for course teaching or advising; they do not
assign a course/student, grant permission, or guarantee current eligibility.
Controllers must also check tenant, appointment status and dates, any relevant
academic qualifications/policies, account access, and authorization.
`temporaryDelegateAssigned` is `"yes" | "no"` (default `"no"`), and
`delegated_personnel` optionally references the `UserModel` account named as
the temporary delegate. This pair will be important for future appointment
coverage, but it is **not** by itself an authorization grant. The service must
verify that the delegate belongs to the same tenant, that the appointment is
active and within its dates, and that the two fields are consistent. Existing
`DelegationModel` records the permission scope delegated from an appointment,
including activation or revocation; future controllers must define how that
record interacts with temporary appointment coverage before letting a delegate
act. The new
partial index helps find a delegate's assignments; it does not enforce a
single delegate or any approval policy.

Course-teaching and student-advising assignments are not yet modeled in this
administrative layer. When introduced, each assignment should reference the
specific eligible `UserPositionModel` appointment, not just Person, so its unit,
title, dates, and eligibility at assignment time are identifiable. Separate
assignment records allow one lecturer to teach multiple course offerings or
advise multiple students while the same Person continues to study.

## Student-number and program-enrollment design

Student number, admission date, expected finish date, and academic state do not
belong on `StudentModel`, because they can differ between admissions.

### StudentModel

`StudentModel` is the durable student identity inside one tenant. Its unique
`tenantId + personId` index prevents duplicate student profiles for the same
Person in the same university. It contains:

- `tenantId` and `personId`;
- the direct profile-picture path;
- `sourceSystem`, `externalId`, and `importBatchId`; and
- `createdBy` and timestamps.

It intentionally has no `studentNumber`, `admissionDate`, or
`studentStatus`.

### StudentIdentifierModel

`StudentIdentifierModel` owns the actual `studentNumber`. One Student can have
several identifiers over time, while one identifier can be referenced by several
related program enrollments.

| Field                     | Meaning                                                                                                                      |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `studentNumber`           | The exact student number. It is stored as String so leading zeros are preserved.                                             |
| `numberPolicy`            | `institution_lifetime`, `enrollment_group`, `program_specific`, or `legacy`.                                                 |
| `status`                  | `active` or `inactive`. `inactive` means the number is not currently usable, while the record remains available for history. |
| `validFrom`, `validUntil` | Optional identifier validity period.                                                                                         |

The unique `tenantId + studentNumber` index prevents assigning one number to
two records in the same tenant, regardless of identifier status. The existing
`tenantId + studentId + status + validFrom` index still supports active/inactive
lookups; it does not depend on a particular enum value and needs no change.
Controllers must also verify that an enrollment's identifier belongs to that
enrollment's Student and tenant.

### StudentEnrollmentGroupModel

An enrollment group expresses why multiple admissions/enrollments are related.
Its `groupTypeId` references an `EnrollmentGroupTypeModel` record belonging
to the same tenant. That catalog has a stable, tenant-unique `code`, multilingual
`name` and `description`, and `active | inactive` lifecycle status.
Administrators can add types such as `fast_track`, `dual_degree`,
`joint_degree`, or `concurrent` without changing the enrollment-group schema.

`ProgramTypeModel` remains the catalog for what a Program is (for example,
Degree or Diploma). It is no longer used to describe why two enrollments are
linked. `StudentEnrollmentGroup.code` identifies one particular student's
arrangement, such as `ft-2026-0042`; `EnrollmentGroupType.code` identifies
the reusable kind of arrangement, such as `fast_track`. The group has an
index for tenant, group type, and status queries.

`studentNumberPolicy` is `shared` or `independent`. This is the explicit
policy signal used by the import and enrollment services; it is not inferred from
similar admission dates or program names. Group status is `active`,
`completed`, or `cancelled`.

Controllers must require an existing, active group type from the same tenant
for a new group. A historical group may still reference a type later marked
inactive; do not delete types already in use. MongoDB ObjectId references alone
do not enforce tenant ownership or referential integrity.

### StudentProgramEnrollmentModel

Each record represents one admission under an entry Program and its initial
curriculum version. It is not a semester registration or course registration.
When a common-entry student later chooses a major or specialization, the original
`programId` and `admissionDate` remain unchanged. The dated placements below
record those choices under the same admission.

| Field                                         | Meaning and rule                                                                                                                                                                                  |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tenantId`                                    | Owning university from trusted request context.                                                                                                                                                   |
| `studentId`                                   | Tenant Student identity.                                                                                                                                                                          |
| `studentIdentifierId`                         | Student number used for this admission. Several linked enrollments may reference the same identifier.                                                                                             |
| `enrollmentGroupId`                           | Optional relationship to related fast-track, integrated, dual, joint, or concurrent enrollments.                                                                                                  |
| `enrollmentNumber`                            | Stable identifier for this specific enrollment/admission, unique within the tenant.                                                                                                               |
| `programId`                                   | Program under which the student was originally admitted. Later major/specialization choices are placements.                                                                                       |
| `curriculumVersionId`                         | Initial curriculum version for this admission. A placement may reference its own applicable curriculum version.                                                                                   |
| `academicPolicyVersionId`                     | Exact admission-time academic policy; its policy pins the grading scale. A placement explicitly pins the resolved stage policy.                                                                   |
| `pathwayVersionId`                            | Historical admission-time pathway version for the entry Program's first decision point. It is not a lifetime lock on all later choices. Each later placement pins the exact edge/version it used. |
| `campusId`                                    | Organization unit that represents the campus.                                                                                                                                                     |
| `admissionDate`                               | Admission date for this program enrollment only.                                                                                                                                                  |
| `expectedFinishDate`                          | Expected completion date for this program enrollment only.                                                                                                                                        |
| `cohortId`                                    | Reference to the tenant's configured intake cohort.                                                                                                                                               |
| `studyModeId`                                 | Reference to the tenant's configured study mode.                                                                                                                                                  |
| `status`                                      | `admitted`, `active`, `on_leave`, `suspended`, `withdrawn`, `completed`, `cancelled`, or `transferred`.                                                                                           |
| `completionDate`                              | Date academic completion was achieved.                                                                                                                                                            |
| `endDate`                                     | Date this enrollment ended for any applicable reason.                                                                                                                                             |
| `previousEnrollmentId`                        | Optional link to the previous admission/readmission record.                                                                                                                                       |
| `sourceSystem`, `externalId`, `importBatchId` | Import provenance for this enrollment, independently of profile provenance.                                                                                                                       |

There is deliberately no unique index on `studentId + programId`: the same
student may be readmitted to the same program later. The controller must still
detect accidental duplicate concurrent admissions according to policy.

The separate `admissionNumber` field has been removed. `enrollmentNumber`
continues to identify the particular admission/enrollment within a tenant.

### Cohorts and study modes

`CohortModel` stores a tenant-scoped intake code, multilingual display name,
optional start/end dates, and `active | inactive` status. Examples include
`engineering-2026-september` and `medicine-2027-january`. Cohort dates describe
the intake window; they do not replace an individual's `admissionDate`.

`StudyModeModel` stores a tenant-scoped code, multilingual name and description,
and `active | inactive` status. Examples include `regular`, `extension`,
`evening`, and `distance`. The university can add new modes as catalog records
without changing the enrollment schema.

Each catalog enforces a unique `tenantId + code` index. The enrollment holds
`cohortId` and `studyModeId` ObjectId references, while staff forms and Excel
files can show or accept the corresponding readable codes. Controllers must
resolve those codes within the selected tenant, reject unknown or inactive
choices for new enrollments, and verify that referenced records belong to that
tenant. MongoDB ObjectId references do not themselves enforce foreign keys or
prevent a cross-tenant reference. Referenced catalog records should normally be
made inactive instead of deleted, so historical enrollments remain readable.
If a student's study mode changes during a program, the service must preserve
the effective-date history separately when historical reporting is required;
replacing the enrollment's single `studyModeId` would only show its latest value.

### Program and curriculum

`ProgramModel.academicLevels` references one or more configurable
`AcademicLevelModel` records. `ProgramModel.programType` references a
`ProgramTypeModel` record. These existing catalogs are registered in the model
index so their references can be populated. Program lifecycle status is
`draft`, `active`, or `retired`; CurriculumVersion uses the same lifecycle
status enum.

`ProgramModel.isAwardDestination` indicates whether a student may finish at
that Program. A common-entry Engineering program can set it to `false`, while
Electrical Engineering or a Power Systems specialization may set it to `true`
according to institutional policy. The default is `true` to preserve the
behavior of existing Program records. Program name or academic level does not
determine whether a stage is transitional.

Use one multi-level Program when the university treats the path as a single
integrated program/curriculum. Use two ProgramEnrollment records and an
EnrollmentGroup when the student is pursuing two distinct degrees whose
relationship must be retained.

### Common-entry programs, majors, and specializations

A move from common Engineering to Electrical Engineering and then to a Power
Systems specialization is usually a progression **inside one admission**. It
does not create three StudentProgramEnrollment records or three admission dates.

`ProgramPathwayVersionModel` defines a rule set for **one choice point** under
an entry Program. `entryProgramId` identifies the original admission path
(Engineering); `decisionProgramId` identifies the student's current stage
(Engineering for major choice, Electrical Engineering for specialization).
`version` is numbered separately for each entry/decision Program pair.
`supersedesVersionId` links the previous version of that same choice point.
`status` is `draft | published | retired`; `validFrom` and `validUntil` define
when a new decision may use this version. A choice window, not a BusinessRule,
determines which cohort or individual enrollment may see its options and when.
`publishedAt` and `retiredAt` record lifecycle dates; `createdBy`
and timestamps support audit. `ProgramPathwayModel` stores each allowed
`fromProgramId -> toProgramId` move within the relevant decision-point version:

```text
Engineering
├── Electrical Engineering
│   ├── Power Systems
│   └── Telecommunications
├── Chemical Engineering
└── Mechanical Engineering
```

For this example, one version governs Engineering -> major edges and another
governs Electrical Engineering -> specialization edges. These edges describe
branching without hardcoding "major" and "specialization" as schema values.
A Program may have more than one incoming pathway. The same Program pair may
appear in several versions, but is unique within one version. Controllers must
require every edge's `fromProgramId` to equal its version's
`decisionProgramId`, prevent self-links, cycles and cross-tenant links, and
check academic policy before accepting a choice.

`StudentProgramPlacementModel` records which path a particular student
actually took. It references the original ProgramEnrollment, selected Program,
that stage's CurriculumVersion, optional previous placement and pathway, the
approval/decision date (`decisionAt`), and effective placement dates.
`curriculumVersionId` freezes the academic requirements for **this stage**;
it is distinct from the pathway version, which controls **which next Program
may be chosen**. A later curriculum change must not silently rewrite an
existing placement's requirements.
`academicPolicyVersionId` pins that stage's resolved academic policy and grading
scale, even when inherited from admission. These exact references do not follow
the tenant's latest configuration automatically.
`CurriculumVersionModel` now stores exact
course-version requirements, receiving-program local credit hours, prerequisites,
mandatory course categories, and stage-completion requirements. Assessment configuration and
results remain later batches. Placement status is
`active`, `progressed`, `changed`,
`completed`, `withdrawn`, or `cancelled`. Only one placement can be active
for an enrollment at a time, enforced by a partial unique index. A
`workflowInstanceId` can link a placement to a configured approval workflow;
`studentChoiceId` links it to the approved ranked-preference record where the
student selected through a choice window. Import provenance can be stored for
migrated placement history.

Example for Meron:

| Record                | Program                | Dates                    | State                         |
| --------------------- | ---------------------- | ------------------------ | ----------------------------- |
| One ProgramEnrollment | Engineering            | Admitted September 2026  | Active throughout the choices |
| First placement       | Common Engineering     | September 2026–June 2028 | Progressed                    |
| Second placement      | Electrical Engineering | September 2028–June 2029 | Progressed                    |
| Third placement       | Power Systems          | From September 2029      | Active                        |

Her student number, enrollment number, and original admission date stay the
same. Each placement may pin a different curriculum version. When Electrical
ends, its historical record remains; Power Systems becomes the current
placement. The enrollment is marked `completed` only when the actual degree
requirements are fulfilled, not merely when a major is selected.

For an ordinary direct-entry degree, the placement can be a single record for
the admission Program. The first placement has no `previousPlacementId` or
`pathwayId`. Later placements must refer to the previous placement and an
edge in the decision-point version applicable when the choice was approved.
`pathwayId` preserves the exact historical edge and thereby its version.
Services must verify matching tenant, enrollment, entry/decision Program,
edge, curriculum, choice window, dates, and workflow decision. They must
update the old placement and create the new one atomically. The database index
guards against two
simultaneously active placements, while the service handles the cross-record
rules.

### Changing pathways during an academic term

The earlier admission-wide version pin protected history but made _future_
choices too rigid. Admission retains its original `pathwayVersionId` for
history, while a newly approved, timed choice window pins the version and
options available at the student's **current decision Program**. A version for
Engineering major selection can therefore remain unchanged while Electrical
specialization windows use a newer version.

| Time           | Electrical specialization version | Options for a student who has not chosen yet |
| -------------- | --------------------------------- | -------------------------------------------- |
| September 2026 | Version 1                         | Power Systems, Control Systems               |
| September 2028 | Version 2                         | Power Systems, Electronics Engineering       |

A student admitted to Engineering in 2026 who reaches Electrical in 2028 can
choose Electronics, even though the admission record still references the
2026 entry-point version. Control no longer appears for a _new_ decision after
the cutover. A student whose Control choice was approved before the cutover
keeps a placement whose `pathwayId` points to the old edge and whose
`decisionAt` proves when it was chosen. That student may continue under an
approved teach-out; the retired edge and curriculum must remain available for
record verification. Neither a new option nor a removed option rewrites an
existing placement. A choice approved but not yet started needs an explicit
institutional grandfathering/cancellation policy; do not infer one merely
from `effectiveFrom`.

At a choice request, the service must (1) identify the tenant, original entry
Program, current active placement, enrollment and cohort; (2) find a
`published` window whose opening and closing times include the server time,
whose audience contains that cohort or _exact_ enrollment, and whose cohort
exceptions do not contain the student's enrollment; (3) show only the
window's embedded options; and (4) record ranked preferences and, after any
choice-approval workflow, the selected option. On placement, atomically record
the option's pathway edge, curriculum version, `studentChoiceId`, decision
time, and effective dates. Take `decisionAt` from the trusted approval event,
not a student-editable field. A missing or closed window is not replaced by a
fallback to the admission-time version or the newest draft.

Administrators edit a pathway `draft`, publish it, and then prepare a choice
window containing an approved subset of that version's edges. The window
cannot be published until its linked workflow instance is `approved`.
Published pathway versions, edges, windows, and their options must be
immutable for new submissions; corrections require a new version/window,
while existing submissions retain the exact option IDs they saw. Retired versions and
edges remain for academic-record retention and teach-out. The schema stores
the references and indexes, but controllers/services must enforce tenant
ownership, matching entry/decision Programs, target cohort/enrollment,
explicit exclusions, active enrollment and placement status,
opening/closing times, non-overlapping or explicitly prioritized windows,
publication immutability, cycles/self-links, curriculum
compatibility, and allowed workflow/status transitions. MongoDB references
alone do not enforce these rules.

For legacy enrollments, retain the admission-time version rather than
reassigning everyone to the newest version. Reconcile historical choices to
their original edges and decision dates. Only future, undecided choices use
an approved choice window for their cohort or individual enrollment, subject
to teach-out policy.

### Timed choice windows and ranked preferences

`PathwayChoiceWindowModel` is the academic administration's publication unit.
It contains `tenantId`, unique `code`, `name: multilingualRequired`, optional
`description: multilingualOptional`, the responsible `organizationUnitId`,
`entryProgramId`, `decisionProgramId`, and the exact published
`pathwayVersionId`. The optional `formDefinitionId` supplies extra dynamic
questions; its generic string options are **not** the authoritative Program
choices. The window embeds its actual `options`: each has its own embedded
ObjectId, a `pathwayId` edge, destination `programId`, `displayOrder`, and
optional `capacity`. Controllers must check each edge belongs to the pinned
version and leads from `decisionProgramId` to the recorded destination. These
options are the exact subset offered in **this** window. Removing the field
would force every window to offer every edge of the pathway version or require
another place to store the per-window subset, order, capacity, and stable
option IDs used by ranked student preferences. Keep it unless the university
deliberately gives up those capabilities.

The window has two distinct workflow-definition references.
`approvalWorkflowDefinitionId` selects the published definition for approving
**publication of this window**, while `choiceWorkflowDefinitionId` selects the
definition for approving **each student's choice**. They can have different
steps and approvers. The administrator selects the publication definition from
definitions available to the tenant/responsible unit when preparing the
window. On submission for publication approval, the service verifies that
definition, creates a WorkflowInstance with
`subjectType: "PathwayChoiceWindowModel"` and this window's ID as `subjectId`,
stores the selected ID as the instance's `definitionId`, and puts the instance
ID in `approvalWorkflowInstanceId`. The definition selection is not inferred
from `choiceWorkflowDefinitionId`. A changed definition requires a new
approval request rather than silently changing an in-progress instance.

`audience: "cohort"` uses non-empty `cohortIds` and no
`targetEnrollmentId`. Its `excludedEnrollments` array contains only an
`enrollmentId` reference and optional `reason: multilingualOptional` per
explicit exception. Exclude by enrollment rather than Student identity so
another independent enrollment of the same person remains unaffected. The
service must reject duplicate IDs, cross-tenant references, and exclusions of
enrollments outside the selected cohorts. Students whose enrollment or current
placement is not active are filtered automatically at display **and** submit
time; they do not need individual exclusion entries.
`audience: "single_student"` uses exactly one `targetEnrollmentId`, no cohort audience,
and an empty `excludedEnrollments` array. The latter is for an approved
late or medical exception: it must not expose the window to anyone else.
`opensAt` and `closesAt` are stored as absolute UTC dates. The window has no
`timeZone` field; the API must interpret the administrator's submitted dates
consistently and store the resulting instants. Both a normal
and a one-student window require `approvalWorkflowDefinitionId` and an
`approvalWorkflowInstanceId` whose `definitionId` matches it and whose final
status is `approved` before publication. `choiceWorkflowDefinitionId` must
select the published workflow to start for each student's choice before the
window can be published. Status is
`draft | pending_approval | published | closed | cancelled | rejected`;
`rejected` means publication approval was denied and the window never opens.
A revised request needs a fresh approval workflow under the configured policy.
A window is
usable only while `published` **and** the current server time is within its
dates. `publishedAt`, `createdBy`, and timestamps preserve publication history.

`StudentPathwayChoiceModel` is unique by tenant, window and enrollment. It
records the student's `currentPlacementId`, ordered `rankedPreferences`
(`rank` plus an embedded window `optionId`), `workflowInstanceId` for the
student's approval process, eventual `selectedOptionId`, and submission,
decision and assignment dates. Supporting reasons or evidence, when required
for that approval, are linked through `WorkflowInstance.formSubmissionId`;
there is no duplicate `formSubmissionId` on the choice. Status has only four values:
`draft | pending | approved | rejected`. A student can edit a `draft` under
policy; submitting starts `pending`, where it remains while review or
allocation is unfinished. Approval sets `approved` and the final
`selectedOptionId`; a denial sets `rejected`. A later placement does not
change the choice status to `assigned`: the placement's `studentChoiceId` and
the optional `assignedAt` timestamp record that outcome. Controllers must enforce unique
contiguous ranks, distinct offered options, authenticated student ownership,
same-tenant references, window timing, valid current placement, and the
approval result before assigning. Capacity and preference allocation are
service responsibilities, not Mongoose guarantees. A rejected choice can be
handled through a new approved window or a documented resubmission policy;
the unique index prevents duplicate choice documents in one window.

Example: Engineering's Electrical students in the September 2026 cohort may
choose Power or Electronics from 1–20 August 2028. A `cohort` window embeds
those two version-2 edges. Meron submits Electronics as rank 1 and Power as
rank 2; the outcome stores the selected embedded option ID. An inactive
enrollment is automatically ineligible. Abel's otherwise-active Engineering
enrollment can be listed in `excludedEnrollments` with a brief reason if he
has an approved alternative academic placement. The window's existing
approval-workflow reference, `createdBy`, timestamps, and tenant audit log
record responsibility; the exception entries do not duplicate actor, date,
or workflow fields. If Hana was ill,
administrators prepare a second `single_student` window targeting only Hana's
enrollment. Its approval workflow must finish before the short exception
period opens. Neither window changes either student's original admission.

Published option lists must not be edited underneath submitted preferences.
The same applies to `excludedEnrollments`: because an entry has no separate
actor, timestamp, or approval reference, freeze the array when the window is
approved. A later exclusion change requires a newly approved window/revision
and an AuditLog entry, not an in-place silent update. If an option is added or
withdrawn, publish a revised window and apply an explicit policy to prior
submissions. If a student's choice is approved before
placement begins, keep the approved choice record; create an `active`
placement only when its previous active placement ends, because the placement
index permits only one active stage per enrollment.

EnrollmentGroup remains separate: it connects **different admissions or
degrees**, whereas placements describe stages **within one admission**. If
Meron also studies a separate MBA at the same time, that MBA has its own
ProgramEnrollment and may be connected to Engineering through an EnrollmentGroup.

## Required student scenarios

| Scenario                                                              | Stored result                                                                                                                                                                                                  |
| --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Normal undergraduate, postgraduate, or PhD study                      | One StudentIdentifier and one StudentProgramEnrollment pointing to a single-level Program.                                                                                                                     |
| One integrated undergraduate/postgraduate or postgraduate/PhD program | One Program whose `academicLevels` references both AcademicLevel records; its `programType` references the configured ProgramType.                                                                             |
| Two linked fast-track degrees sharing a student number                | Two ProgramEnrollments, one EnrollmentGroup with `studentNumberPolicy: "shared"`, and both enrollments referencing one StudentIdentifier.                                                                      |
| Two independent/concurrent degrees                                    | Two ProgramEnrollments. Use an independent/concurrent group when the relationship matters; each enrollment may reference a different StudentIdentifier.                                                        |
| Later postgraduate/PhD return after an earlier degree                 | Create a new ProgramEnrollment with its own admission/expected-finish dates and, when policy requires, a new StudentIdentifier. Preserve the earlier enrollment.                                               |
| Student who is also a lecturer                                        | One Person, one Student, one User/TenantMembership when login is needed, program enrollments for study, and one or more UserPosition appointments plus separately granted staff permissions for teaching work. |
| Common Engineering followed by a major and specialization             | One ProgramEnrollment for the Engineering admission, one placement per stage, and ProgramPathway edges for allowed moves.                                                                                      |

Example: Hana's fast-track undergraduate and postgraduate enrollments can both use
StudentIdentifier `000123`, while the records retain separate enrollment numbers
and dates. If she returns years later for an unrelated PhD and policy issues
`PHD-2033-0044`, create a second StudentIdentifier and reference it from the new
PhD enrollment. Do not create another Student or Person.

## How student status is managed

There is no stored `Student.studentStatus`. The meaningful academic state is
stored per `StudentProgramEnrollment`.

If Hana withdraws from the undergraduate enrollment while the postgraduate
enrollment remains active:

- set only the undergraduate enrollment to `withdrawn` and its `endDate`;
- leave the postgraduate enrollment `active`;
- leave her Student profile intact;
- leave her lecturer appointment and any staff access unchanged; and
- determine student-service eligibility from the relevant enrollment(s), not from
  a global flag.

When a screen needs an overall label, derive a summary from all current
enrollments. For example, the university may display “active” when at least one
enrollment is active, “on leave” when none is active but at least one is on leave,
and “former student” when every enrollment is terminal. That summary is a
policy-driven projection, not persisted source-of-truth state.

Controllers must define the allowed transitions. Typical examples include
`admitted -> active`, `active -> on_leave`, `on_leave -> active`,
`active -> completed`, and `active -> withdrawn`. A transition must update only
the selected enrollment and should produce an audit record. Cancellation,
transfer, suspension, completion, and readmission rules remain institutional
policy.

`StudentIdentifier.status` controls whether a number is currently usable for
matching/login; it does not describe academic participation.
`StudentEnrollmentGroup.status` describes the linked-program arrangement; it
does not overwrite its member enrollments.
`TenantMembership.status` describes account access to the tenant; it does not
replace enrollment state.

## How appointment and staff access are managed

This LMS does not store an institution-wide employment number or employment
status. It is not the HR system of record. `UserPosition.status` (`active` or
`expired`) applies to one appointment. A Person may have an expired department-head
appointment and an active lecturer appointment at the same time. Start/end dates
also matter; an `active` value alone does not make an appointment effective today.

Related states remain independent:

- `StaffAccess.status` (`active` or `revoked`) controls a staff permission grant.
- `TenantMembership.status` controls tenant portal access.
- `User.status` controls the shared login account.
- Student ProgramEnrollment statuses control academic participation.

The presence of an appointment is not an authorization grant. A future staff
service must check the Person's tenant visibility, effective appointment,
membership, and appropriate permission. When an external HR event indicates the
Person is no longer eligible to serve, controllers should expire affected
appointments and revoke staff access/sessions through an auditable process; the
schema does not cascade those changes. Historical appointments and academic
records remain intact. If full employment lifecycle tracking later becomes
necessary, design it as a separate HR integration/domain rather than overloading
appointment status.

## Import provenance fields

`StudentModel` and `UserPositionModel` both contain `sourceSystem`,
`externalId`, and `importBatchId`. `UserPositionModel` also contains
`externalPersonId` for import reconciliation.

### sourceSystem

`sourceSystem` is a stable, controlled code for the system that owns or supplied
the external record, for example `legacy_sis`, `legacy_hr`, or
`partner_college_sis`. It should not contain a changing display name, file name,
or spreadsheet row number. The importer should normalize it and select it from a
configured integration/template, rather than trusting arbitrary cell values.

### externalId

`externalId` is that source system's opaque identifier for this exact domain
record. On Student it identifies the tenant student profile; on UserPosition it
identifies one appointment. It is not automatically the student number, an
employee number, email address, or Person ID.

The partial unique index on
`tenantId + sourceSystem + externalId` supports idempotent import/upsert while
allowing manually entered records to omit these fields. `sourceSystem` and
`externalId` must be treated as a pair. If either is absent, controllers should
not use the other as a trusted match key. If a trusted external key and a local
student number or external person key point to different people, stop that row
for reconciliation instead of merging automatically.

`UserPosition.externalPersonId` is an optional source-system person key, repeated
on each appointment imported for the same human. It is intentionally **not
unique**: one human can hold multiple positions, each with its own unique
appointment `externalId`. Use it only together with tenant and source system to
help locate a verified Person; it does not itself create a Person reference or
permit merging people without review. A new import may supply a different
source-person key for the same human, so Person reconciliation remains a separate
step.

Each related domain record has its own external identity. For example, a Student,
StudentIdentifier, StudentEnrollmentGroup, StudentProgramEnrollment, and
StudentProgramPlacement imported from the same SIS can each have a different
`externalId`. Reusing the Student's externalId on every placement or enrollment
would make retries ambiguous.

### importBatchId

`importBatchId` points to the batch that initially created the record. It provides
lineage from a domain record back to its uploaded file/template and batch outcome.
It should not be overwritten on every later update. Later import changes are traced
through `ImportRow.result` references and audit events. A manually created record
may omit `importBatchId`.

These fields do not replace Person matching. A verified link to an existing Person
is still required when one human arrives from both SIS and HR sources.

## Bulk Excel import

The schema supports large student and staff imports without placing an entire
workbook in one document.

| Model                 | Responsibility                                                                                                                                |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `ImportTargetModel`   | Tenant-owned, versioned business-task catalog with multilingual target and field labels, aliases, type/lookup hints, and create requirements. |
| `ImportTemplateModel` | One versioned mapping from spreadsheet headers to approved target field keys, with blank-cell policy and lifecycle.                           |
| `ImportBatchModel`    | Tenant, template, direct Excel-file path, checksum, uploader, mode, status, counts, retry key, and direct error-report path.                  |
| `ImportRowModel`      | One staged row with normalized data, validation errors, action, attempts, status, and resulting record IDs.                                   |

### Guided target and field selection

An ImportTarget is a **business task**, not a MongoDB model name. Intended
catalog codes include `students`, `student_identifiers`,
`student_enrollment_groups`, `student_program_enrollments`,
`program_placements`, `staff`, `appointments`, and `signatures`. These are
examples to configure and support with registered import handlers; creating a
catalog document alone does not implement an executable importer. A task may
produce several domain records: `staff` can match/create a Person and create a
UserPosition, while `students` can match/create a Person and a Student.

`ImportTargetModel` stores `tenantId`, stable `code`, `version`, multilingual
`name` and optional `description`, `status`, and embedded
`fields`. Each field has a stable `key`, multilingual `label` and optional
description, spreadsheet `headerAliases`, example value, `dataType`, optional
`lookupKey`, `requiredOnCreate`, and `displayOrder`. The unique
`tenantId + code + version` index preserves distinct catalog versions.
`code` is sufficient for a future server-side registry to select the reviewed
import handler; there is no separate `handlerKey` field. `lookupKey` likewise
identifies a reviewed lookup. Neither value may be interpreted as an arbitrary
model name, collection name, or database query supplied by an administrator.
Only registered handlers and their allowed field keys may write domain records.

An administrator-facing import screen should list only published target
versions for the trusted tenant, then show friendly labels such as "Email"
and "Program code". The administrator selects a target and maps detected
Excel headers to those choices; they never type `Person.email`, an ObjectId,
or an arbitrary database path. For a `Program code` field, a registered handler
must resolve the code inside the tenant rather than write the cell as an ID.

`ImportTemplate.targetId` references the **exact ImportTarget version** used
to build its mapping. `ImportTemplate.mappings` now pairs `column` with
`fieldKey`, not a free-text database `field`. Its `required` flag says that
the mapped column must be filled in applicable rows; a create/upsert mapping
cannot weaken a target field marked `requiredOnCreate`. For example:

| Excel header             | Friendly field label | Saved field key       |
| ------------------------ | -------------------- | --------------------- |
| Email Address            | Email                | `person_email`        |
| StudentProfileExternalId | Student source ID    | `student_external_id` |

The field keys are stable importer vocabulary, **not** Mongoose paths. The
import handler translates them into verified Person/Student operations.
`ImportBatch.templateId` fixes the template used for one upload, so the batch
can be traced through Template -> Target version. Published target/template
versions should be treated as immutable: publish a new version for changed
field meanings, requirements, or mappings; retire old versions for new use
without deleting historical batches.

The target `code` identifies the **intended import workflow**, not by itself
the exact database writes. A future server-side registry must define which
models each supported code may read or write and show those intended outputs
in the upload preview. For example, `students` may match/create Person and
create/update Student, while `staff` may match/create Person and create
UserPosition. The actual outcome can differ per row: a Person may already
exist, a row may fail validation, or a record may be updated rather than
created. After processing, `ImportRow.result` holds known resulting record
IDs and the executor's model-level operation records; audit records should
also describe material writes.

`server/services/ImportCatalog/importCatalogService.js` now provides
tenant-scoped published-target/template lookup, header suggestions from labels
and aliases, and mapping checks for unknown/duplicate fields and required
create fields. Suggestions are **not** automatic approval: ambiguous or
unmatched headers require user confirmation.

`server/services/ImportExecutor/importExecutorService.js` now executes
confirmed, already-mapped row values for the registered target codes
`students`, `student_identifiers`, `staff`, and `appointments`. It is a service
foundation, not an HTTP controller or Excel parser: controllers must read the
workbook, call the catalog service, obtain user confirmation, and pass rows in
the form `{ rowNumber, values }`. The executor then resolves the published
template and target for the trusted tenant, creates `ImportRow` records, runs
tenant-scoped handlers, updates the batch status/counts, and records each
actual write in `ImportRow.result.records` as:

```js
{ model: "PersonModel", recordId: personId, operation: "created" }
{ model: "StudentModel", recordId: studentId, operation: "created" }
```

Possible operations are `created`, `updated`, `matched`, and `skipped`. A
student import can therefore populate Person and Student, while a staff import
can populate Person and UserPosition. A failed row is marked `invalid` or
`failed` with validation errors and does not receive successful result records.
The executor does not yet provide cross-row transactions; it performs
compensating cleanup for records it created in a row when a later write in that
same row fails. An Excel parser, preview UI, HTTP endpoint, and error-workbook
generator are also not included yet. Those layers must still enforce tenant
ownership, target support, per-row validation, authorization, and a deliberate
retry policy before production use.

`ImportRow.result` can record `studentId`, `studentIdentifierId`,
`enrollmentGroupId`, `programEnrollmentId`, `programPlacementId`,
`personId`, `appointmentId`, and related results. Its `records` array records
the actual model-level effects for the row:

```js
records: [
  { model: "PersonModel", recordId: personId, operation: "created" },
  { model: "StudentModel", recordId: studentId, operation: "created" },
];
```

`operation` is `created`, `updated`, `matched`, or `skipped`; a failed row has
validation errors and no successful records. It no longer stores
`staffProfileId`.

### Recommended workbook representation

Administrators should use business keys, not MongoDB ObjectIds.

| Sheet/target       | Example columns                                                                                                                                                                                                                                         |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Students           | PersonExternalId, NameEn, NameAm, Email, Phone, Gender, StudentProfileExternalId, ProfilePicturePath                                                                                                                                                    |
| StudentIdentifiers | StudentProfileExternalId, StudentNumber, NumberPolicy, ValidFrom, ValidUntil, IdentifierExternalId                                                                                                                                                      |
| EnrollmentGroups   | StudentProfileExternalId, GroupCode, GroupTypeCode, StudentNumberPolicy, StartDate, GroupExternalId                                                                                                                                                     |
| ProgramEnrollments | StudentProfileExternalId, StudentNumber, GroupCode, EnrollmentNumber, ProgramCode, CurriculumCode, AdmissionPathwayVersion, CampusPath, CohortCode, StudyModeCode, AdmissionDate, ExpectedFinishDate, Status, EnrollmentExternalId                      |
| ProgramPlacements  | EnrollmentNumber, ProgramCode, CurriculumCode, PreviousProgramCode, PathwayDecisionProgramCode, PathwayVersion, DecisionAt, EffectiveFrom, EffectiveUntil, Status, PlacementExternalId                                                                  |
| Staff              | PersonExternalId, NameEn, NameAm, Email, Phone, Gender, ProfilePicturePath, OrganizationUnitPath, PositionNameEn, PositionNameAm, OfficialTitleEn, OfficialTitleAm, StartDate, EndDate, Status, CourseEligible, AdvisingEligible, AppointmentExternalId |
| Appointments       | PersonExternalId, SourceSystem, OrganizationUnitPath, PositionNameEn, PositionNameAm, OfficialTitleEn, OfficialTitleAm, StartDate, EndDate, Status, CourseEligible, AdvisingEligible, AppointmentExternalId                                             |

For a simple workbook, one Student row can be followed by identifier and enrollment
rows. The `staff` target can stage one Person plus appointment per row, while an
`appointments` target can link additional appointments to a previously verified
Person. Neither target requires a User login account at import time. A future
importer may also accept a denormalized sheet and split each accepted row into
the same records. Repeated Person data must be reconciled; “last row wins”
must not silently overwrite conflicting identity data.

### Processing sequence

1. Authorize the uploader for one tenant, list that tenant's published
   ImportTargets, and select the intended business task. Show the target's
   friendly field catalog and accepted workbook examples.
2. Upload the file, suggest mappings from its headers, and have the user
   confirm all mappings. Validate the selected field keys against the exact
   target version and publish a versioned ImportTemplate. Do not accept raw
   database paths or arbitrary handler names from the browser.
3. Store the Excel file privately and save its location directly in
   `ImportBatch.fileAssetId`.
4. Stage rows with their original row numbers. Parse student numbers and source
   identifiers as text so leading zeros and long identifiers survive Excel conversion.
5. Resolve AcademicLevel, ProgramType, EnrollmentGroupType, Program,
   CurriculumVersion,
   decision-point ProgramPathwayVersion and its version-specific edges, Cohort,
   StudyMode, campus OrganizationUnit, and other catalog keys inside the
   selected tenant. Workbook codes become tenant-owned ObjectId references
   only after a successful lookup.
6. Match trusted external keys and local identifiers. Never merge people by name
   alone.
7. Validate required controller fields, dates, enums, reference ownership,
   duplicate keys, numbering policy, concurrent-study policy, admission-time
   pathway version, historical placement decision dates and matching edges,
   and allowed status transitions.
8. Show a preview of creates, updates, skips, and errors, with friendly field
   labels and Excel row numbers. Require confirmation before commit.
9. Commit bounded chunks in dependency order: Person/Student,
   StudentIdentifier and EnrollmentGroup, historical decision-point pathway
   versions and their edges, ProgramEnrollment with its original entry-point
   version, its first placement and later placements with their exact historical
   edge/version and `decisionAt`, UserPosition linked to Person, then separately
   authorized account/access/signature operations.
10. Store resulting IDs and model-level operations on each ImportRow and audit
    material updates.
11. Generate the error workbook and store its direct location in
    `ImportBatch.errorReportAssetId`.

Each batch has a tenant-scoped idempotency key, and each row is unique by
`tenantId + batchId + rowNumber`. Unique domain indexes provide the final
duplicate guard; they do not replace the importer reconciliation algorithm.

No row missing from a new workbook is automatically deleted, withdrawn,
terminated, or revoked. Blank cells preserve existing values unless an explicitly
authorized template says to clear an optional field.

## Permission models

The user's current PermissionCategory, Permission, and Group designs are preserved:

- PermissionCategory retains multilingual `name`, `createdBy`, and its current
  indexes.
- Permission retains `code_name`, multilingual `name`, `category`,
  `createdBy`, and its current indexes. It also has
  `isSensitivePermission: "yes" | "no"` (default `"no"`) to label permissions
  that require special handling when route and middleware authorization is
  implemented. This label does not itself enforce additional checks or grant
  any authority. The existing Permission indexes are unchanged.
- Group retains multilingual `name`, `lstOfPrms`, status, `createdBy`, and
  its current indexes.

No student profile stores `group`, `addPrms`, or `restrictedPrms`.
`StaffAccessModel` retains those permission fields for staff membership access.
Restrictions take precedence when the permission service calculates effective
access. An appointment title does not itself grant a permission.

### Position-based delegation

`DelegationModel` now links `fromPosition` to the delegator's
`UserPositionModel`, `organizationUnitId` to its organization unit, and
`delegator`/`delegatee` directly to User accounts. `permissionIds` is the
explicit set of delegated permissions: an empty array grants none. The record
starts `pending`, can be `rejected` with `rejectedBy`, `rejectedAt`, and
`rejectionExplanation`, becomes `active` with `activatedBy` and `activatedAt`,
and can later be `revoked` with `revokedBy`, `revokedAt`, and
`revokeExplanation`. `delegationLtr` and `revokingLtr` store uploaded letter
locations as Strings.

`startDate` is required. `endDate` is optional so an active delegation may
remain open-ended until it is revoked. To act at a particular instant, the
authorization service must check `status: "active"`, `startDate <= now`, and
either no `endDate` or `endDate >= now`. It must also verify the tenant,
delegator's ownership and current validity of `fromPosition`, the matching
organization unit, the delegatee's active tenant access, and that each
delegated permission is within the delegator's authority. Neither the
`UserPosition.delegated_personnel` marker nor a delegation record alone
bypasses these checks. Indexes support active delegatee lookups and delegation
history by source position or organization unit.

### Administration authorization (route and middleware work)

`UserModel.isSuperAdmin` adopts the GIETEST `"yes" | "no"` convention and
defaults to `"no"`. It belongs on the login account, not `PersonModel`: a Person
is the human identity, whereas global administrative authority governs the
account's authenticated actions. `"yes"` identifies a global system
administrator across tenants. It does not change `Person.tenantIds`, create a
tenant membership, or place `group`, `addPrms`, or `restrictedPrms` on User.

A super-admin account must not be assigned ordinary allowed or restricted
permissions. When the account is promoted, the future administration service
must review and remove any StaffAccess group/additional/restricted permission
assignments, without deleting the
Person, student profiles, staff appointments, or historical tenant memberships.
The future authorization middleware should recognize an active, authenticated
`isSuperAdmin: "yes"` account as global authority rather than calculate its
permissions from Group or StaffAccess. Promotion and revocation must be tightly
restricted and audited; sessions should be invalidated or refreshed when the
flag changes. Authentication, account status, MFA requirements, sensitive-action
controls, and audit logging still apply. The model flag alone does not enforce
any of these rules or protect a route that has no authorization check.

Organization-admin and ordinary-permission behavior will also be handled in
routes and middleware. `PlatformRoleModel` and `PlatformAccessModel` have been
removed; they do not define global, organization, or normal administrator
levels. `StaffAccessModel` does **not** contain an `administrationLevel` field
or an admin-level index. Tenant membership, group, additional-permission, and
restricted-permission records remain available for non-super-admin accounts.
No access level is inferred merely from a tenant ID or appointment title.

`User.hasChangedPwd` is `"yes" | "no"` and defaults to `"no"`. It records
whether the account holder has changed the password; it does **not** mean
"must change password now." Routes must establish any first-login or
administrator-required password-change policy separately. `passwordChangedAt`
records when a change occurred.

Indexes on `PersonModel` support tenant-filtered English/Amharic name search,
email lookup, and phone lookup. `UserModel` retains its unique `personId`
index; the former `tenantIds` account index is removed. The existing global
unique Person email remains unchanged. Controllers must handle global email
collisions without leaking whether another tenant owns the address.

## Direct media locations

`MediaAssetModel` has been removed. Media-related fields store String locations
directly and include comments identifying them as upload fields.

| Model field                                    | Stored value                                                                    |
| ---------------------------------------------- | ------------------------------------------------------------------------------- |
| `Person.profilePictureAssetId`                 | Shared person profile-picture path, including staff use.                        |
| `Person.signature`                             | Base64-encoded personal or student signature image/data URL.                    |
| `Student.profilePictureAssetId`                | Student profile-picture path.                                                   |
| `CMSContent.mediaAssetIds`                     | Array of CMS media paths.                                                       |
| `FormSubmission.attachmentEvidence`            | Array of private evidence-upload paths.                                         |
| `Delegation.delegationLtr`                     | Delegation-letter upload path.                                                  |
| `Delegation.revokingLtr`                       | Revocation-letter upload path.                                                  |
| `LetterHeaderFooterVersion.headerImagePath`    | Versioned institutional header-image path.                                      |
| `LetterHeaderFooterVersion.footerImagePath`    | Versioned institutional footer-image path.                                      |
| `LetterHeaderFooterVersion.watermarkImagePath` | Optional versioned watermark-image path.                                        |
| `IssuedDocument.generatedAssetId`              | Current generated transcript/document path; per-generation history is deferred. |
| `ImportBatch.fileAssetId`                      | Uploaded Excel-file path.                                                       |
| `ImportBatch.errorReportAssetId`               | Generated error-report path.                                                    |

Despite the existing `AssetId` suffixes, these fields are Strings, not ObjectId
references. The suffixes were retained to minimize unrelated renaming.

Controllers must still prevent path traversal, generate server-controlled unique
names, authorize download access, restrict MIME type and size, scan uploads when
required, and distinguish public CMS media from private profiles, imports,
signatures, transcripts, and error reports. Never accept an unrestricted filesystem
path from a spreadsheet or browser.

`Person.signature` stores a Base64-encoded signature image or data URL. The
same field supports a student's signature and an administrator's signature; it
is not a separate student or employee identity. When an official document is
generated, the issuance service reads the current Person signature and copies it
into the document's `signatories[].signature` Base64 snapshot together with
`personId`, name, and official title. Changing the Person signature later does
not rewrite an already issued document.

Controllers must accept only approved image MIME types, validate the Base64
format and decoded size, reject oversized payloads, and avoid exposing the
signature in ordinary Person searches. Base64 increases storage size, so the
service should select a practical image limit and use a separate protected
media strategy if signatures become large or numerous.

## Status enum summary

The principal status groups are:

- Academic catalog: Program, CurriculumVersion, GradingScaleVersion and
  AcademicPolicyVersion use
  `draft | active | retired`.
- Program pathway versions use `draft | published | retired`. Program placements use
  `active | progressed | changed | completed | withdrawn | cancelled`.
- Pathway choice windows use
  `draft | pending_approval | published | closed | cancelled | rejected`.
- Registration campaigns use the same
  `draft | pending_approval | published | closed | cancelled | rejected` lifecycle;
  their reviewer availability flag is `yes | no`, not a workflow status.
- Student pathway choices use `draft | pending | approved | rejected`.
- Student number: `active | inactive`.
- Cohort and StudyMode catalogs: `active | inactive`.
- Enrollment group: `active | completed | cancelled`.
- Enrollment group type catalog: `active | inactive`.
- Program enrollment:
  `admitted | active | on_leave | suspended | withdrawn | completed |
cancelled | transferred`.
- Appointment: `active | expired`.
- Account, Person, Organization, OrganizationUnit,
  OrganizationUnitType, TenantMembership, and Group use their defined
  active/inactive lifecycle.
- Staff/Platform access and IP policies use `active | revoked`.
- Workflow instances use exactly
  `pending | in_progress | approved | rejected`. Tasks use
  `pending | approved | rejected`.
- Versioned definitions/configuration use
  `draft | published | retired`.
- Import batches use
  `uploaded | validating | ready | running | completed | partial | failed |
cancelled`.
- Import rows use
  `pending | valid | invalid | processing | succeeded | failed | skipped`.

Enums prevent unknown values at the schema layer. Services must still determine
who may make a transition and whether it is valid from the current state.

## Transcripts, signatures, and documents

`DocumentTemplateModel` has been replaced by `LetterHeaderFooterVersionModel`.
The current document models are `LetterHeaderFooterVersionModel`,
`IssuedDocumentModel`, and `DocumentRevocationModel`. They provide the document
record structure; transcript rendering, issuance, student requests, grade-result
finalization, and public QR verification endpoints are **not yet implemented**.

### Versioned institutional letterhead

Each letterhead version belongs to one tenant and has a stable `code` and
numeric `version`. It stores direct media paths for the header, footer, and
optional watermark. `organizationUnitId` can narrow it to a campus or unit;
an empty `documentTypes` array makes it available to all document types, while
nonempty values narrow the document types. `cohortIds` can target specific
intakes. When that array is empty, `appliesToAdmissionFrom` and
`appliesToAdmissionUntil` can select an admission-date range. A published
version must be treated as immutable by controllers, even when it is later
retired. `retired` prevents new intake assignments but must not prevent
historical students from reproducing their assigned format. Publishing must
reject ambiguous overlapping versions for the same
tenant, unit, document type, and intake. Controllers must also verify that any
referenced unit and cohort belong to the same tenant.

Transcript letterhead selection must use the relevant program enrollment's
`cohortId` or `admissionDate`, not the date of printing. Thus a 2016-intake
student printing in 2026 can still receive the version assigned to the 2016
intake. The selected `letterHeaderFooterVersionId` is pinned to the issued
document. A student with separate enrollments in different years can receive
different historical versions. Historical imports must establish the correct
cohort or admission date, and older letterhead versions must remain available.

`verificationNotice` permits translated footer wording. The future renderer
must always include a clear instruction to scan the QR code for authentication,
using an approved default if that field is absent. The notice and QR are
renderer-controlled overlays; an uploaded footer image cannot suppress them.

### Issued-document identity and replacement

`IssuedDocument.documentType` identifies the report type, such as a semester
or cumulative transcript. `requestedBy` records the account that asked for it;
`issuedBy` remains the authorized issuer. `recordSnapshot` and `signatories`
hold the academic and signing information as it stood at issuance. The
`contentFingerprint` is intended to be a deterministic SHA-256 digest of
normalized authenticated content and applicable version IDs. `documentHash`
is separately the SHA-256 digest of the generated PDF; bcrypt must not be used
for either equality/digest purpose.

The QR should contain a verification URL with a public, opaque
`verificationId` and a private token. `verificationTokenHash` stores a bcrypt
hash for token comparison. `verificationTokenEncrypted` stores an encrypted
copy so an unchanged report can reproduce the **same QR**; bcrypt is salted and
one-way, so its hash alone cannot reproduce the token. The encryption key
version is recorded in `verificationTokenKeyVersion`. The token and encryption
keys must never be returned in ordinary document queries. The hash and
encrypted-token fields are excluded from normal Mongoose selections. The unique lookup
index is on `verificationId`, not the bcrypt hash. A verifier must find the
document by that ID and compare the presented token with bcrypt. The issuer
must generate these values securely; model fields alone do not do so.

If authenticated content is unchanged, a new PDF can be generated using the
existing document revision and QR. A material correction, including a grade
change or a change to authenticated signing/policy content, must create a new
issued revision with a new verification ID/token, link it through `replacesId`,
and mark the previous revision `superseded`. The old QR must report that it
was superseded, never silently authenticate the new content. Explicit
administrative revocation continues to use `DocumentRevocationModel` and the
issued document's `revoked` status. `current`, `superseded`, and `revoked`
transitions are service/controller responsibilities; schemas do not implement
the workflow. The current `generatedAssetId` and `documentHash` represent the
stored output on this record. An append-only per-generation record will be
needed later to retain every distinct PDF and verify exact PDF bytes across
multiple downloads; that model is intentionally **not** introduced in this
phase.

### Implemented grading versions and remaining document work

The current `CurriculumVersionModel` holds curriculum requirements but does
not hold grading bands or finalized course results. Batch 2 now implements
`GradingScaleVersionModel` for grade bands/points and `AcademicPolicyVersionModel`
for the associated GPA/academic rules. Enrollment and placement pin exact
policy versions; the future batch 8C finalized result must also preserve the
exact scale/policy and awarded credits used for that attempt. Grade calculation
and finalized result schemas are not implemented yet. A cumulative transcript spanning
different grading scales must explain which scale applies to which results;
it must not re-grade historical work under the current scale. If a historical
transcript format includes body layout, columns, or GPA display—not only
header/footer artwork—a separate versioned transcript-format policy will also
be required. Student request/eligibility and per-generation history models
remain future work. No references to models that do not yet exist were added
to the current schemas.

If document records already exist in a deployed database, changing the schema
does not migrate them automatically. Before using the new issuer, map old
`DocumentTemplateModel` records to the appropriate letterhead versions and
replace each old `IssuedDocument.templateId` with
`letterHeaderFooterVersionId`. Do not delete historical template files or
issued PDFs. Populate QR credentials only through a secure, controlled
backfill; never infer or expose a token from its bcrypt hash.

An issued program-specific transcript can reference
`programEnrollmentId`. Issuance must verify the student, tenant, enrollment,
placement history and each placement's decision-point pathway version, approved academic data,
signing Person, appointment, official title, and current Base64 Person signature. The
issuance record snapshots the path through Engineering, major, and specialization,
together with the signer name/title/signature and academic content. Later placement changes do not
rewrite an already issued record.

A Base64 signature image is not a cryptographic digital signature or proof of authority
by itself. The issuing controller must verify the authorized user's permission,
appointment, tenant, and document scope before copying `Person.signature`.
Generated PDF files must be immutable after they are written; a reprint creates
a new PDF file. The present schema retains only the current generated file path
until per-generation history is designed. Corrections create a new issued
revision or an explicit revocation rather than rewriting an old snapshot.

## Sessions, auditing, workflow, CMS, and integrations

- ActiveSession stores student/staff portal context for a tenant membership.
- PlatformSession stores platform-wide login/device sessions. Global-admin
  authority comes from `User.isSuperAdmin`; organization-admin and normal
  authorization decisions are deferred to routes and middleware, not separate
  platform role or access records.
- Authentication uses the local User account and configured account/password
  flows. External authentication identities, account-token records, and MFA
  factor records are not part of this model catalog.
- AuditLog records both tenant and platform events, separated by `scope`.
- FormDefinition/FormSubmission and the three active workflow models support
  configurable forms and approvals. The old unused WorkflowModel and the
  BusinessRuleModel are no longer registered or present in this model catalog.
- `SettingModel` is not registered or present for now; future administrative
  configuration can be designed when its concrete requirements are known.
- CMSContent supports public and audience-restricted pages, announcements, news,
  and FAQs.
- Notification stores delivery attempts and outcomes.
- OrganizationIntegration stores tenant integration configuration and protected
  credential references.

The two portals may share authentication but must issue sessions with the selected
tenant, membership, and portal context. Student ownership rules and StaffAccess
permission rules remain separate.

### Platform device sessions and selective logout

`PlatformSessionModel` holds one platform-wide login session per browser/app
sign-in. `sid` is the unique session identifier. `deviceLabel`, `deviceType`,
`browserName`, and `operatingSystem` support a human-readable device list;
these descriptions are advisory and must not be trusted for authorization.
`userAgentHash` and `ipHash` are private security context, not readable device
names or locations. `lastSeenAt` supports recent-activity display and should be
updated at a throttled interval. `tokenFamilyId` can tie rotated refresh
tokens to one login. `refreshTokenHash` remains hidden from ordinary queries.

A platform session is active only when `revokedAt` is absent,
`expiresAt` is in the future, the linked User account is active, and the
session's `securityVersion` still matches the User's current value. A
Gmail-like "sign out this device" operation must select one session by
`userId` and `sid`, set `revokedAt`/`revokedBy`/`revocationReason`, and leave
other sessions untouched. "Sign out all devices" can revoke every session
for the User or increment `User.securityVersion`. Every authenticated request
must enforce these checks; simply storing `revokedAt` does not invalidate a
self-contained token unless the middleware checks the session. Expired
sessions are removed by the `expiresAt` TTL index, so long-term login audit
belongs in `AuditLogModel` rather than the session collection.

`PlatformSessionModel` has no tenant ID and is for platform-wide logins.
Tenant-bound staff and student logins use `ActiveSessionModel`, which already
has device labels, last-seen time, expiration, and revocation fields. The same
device-list and selective-logout behavior will need to be applied to that
model when tenant-portal authentication is implemented. No login, device-list,
or logout controllers are implemented by these schemas alone.

### Unified audit log

`AuditLogModel` is the only audit collection. `scope: "tenant"` (the default)
records actions within a university and must carry that university's
`tenantId`. `scope: "platform"` records platform-administration actions;
`tenantId` is omitted, while optional `targetTenantId` identifies a university
affected by a platform action. A platform log does **not** become visible to
that tenant merely because `targetTenantId` matches it. Authorization and
queries must filter by `scope`; tenant staff may read only their own tenant
logs, while platform logs require separate platform authority. Indexes support
tenant timelines, entity history, platform timelines, and affected-tenant
platform investigations.

The required `details` String is the human-readable account of what happened,
such as "Registrar approved the Electrical choice window." `reason` is a
narrower justification, and `changedFields` lists affected property names.
There is no `metadata` field: additional context must be expressed in
`details` or in the existing dedicated audit fields. Keep descriptions
specific, concise, and free of secrets or unnecessary personal data. Because
`details` is text, it is not a substitute for structured before/after values
when machine-readable change reconstruction is required; that would need
explicit fields or a separate approved design later.
Audit entries should be append-only through application policy; ordinary
administrative screens must not edit or delete them.

### Three-model workflow contract

`WorkflowDefinitionModel` is a tenant-owned, versioned approval template.
Its `code` is the stable purpose identifier; there is **no** separate
`processKey` or `entryStepKey`. A subject such as PathwayChoiceWindow selects
a particular published definition. `organizationUnitId` supports a
department-specific definition or a tenant-wide fallback when omitted, but
the subject/service must select one unambiguously. There is no
`includeDescendants` field on this schema. Its
`name` uses `multilingualRequired`; optional `description` uses
`multilingualOptional`. A published definition must be treated as immutable;
new policy creates another version. Status is `draft | published | retired`.

Each embedded `steps` item contains exactly the requested fields:

| Field                 | Meaning                                                                                                             |
| --------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `orgunitId`           | Required reference to an **OrganizationUnitModel**. It identifies the approval office/unit, not a human Person.     |
| `role`                | Optional multilingual display label for the expected approver. It is not an authorization key.                      |
| `description`         | Optional multilingual instructions.                                                                                 |
| `step`                | Required positive sequence number. The service sorts ascending, checks uniqueness and requires a usable first step. |
| `documentRequirement` | `not_required`, `mandatory_on_approval`, `mandatory_on_rejection`, or `mandatory_always`.                           |

For example, one department's definition can list the department office at
step 1, dean's office at step 2, and president's office at step 3. Another
department may publish its own definition with a different sequence. The
actual decision maker must be an authorized active tenant member with
appropriate StaffAccess for the step's OrganizationUnit; display `role` text
or an OrganizationUnit ID alone does not grant authority. `UserPositionModel`
can supply appointment evidence and official titles; `DelegationModel` may
authorize a properly scoped substitute. These are existing models, not new
workflow collections.

`WorkflowInstanceModel` tracks a single subject (`subjectType`/`subjectId`),
its immutable `definitionId`, requesting user, organization unit, optional
form submission, current numeric step, optimistic revision, and completion
time. It has **only four statuses**: `pending` until the first approval,
`in_progress` after at least one approval while later steps remain,
`approved` after every required step approves, and `rejected` as soon as any
step rejects. A rejected request requires a new instance if the subject is
resubmitted. There is no cancellation or return-to-draft state on the
instance. The optional idempotency key has a partial unique index, so
unrelated requests that omit it do not collide.

`FormDefinitionModel.fields[].type` is a closed enum of `text`, `description`,
`number`, `date`, `boolean`, `select`, `multiselect`, and `file`, with `text` as
the default. The `options` array supplies stable value/multilingual label objects for select controls;
description fields display instructions. This prevents unknown
form-control types from being saved; controllers must still validate values,
required answers, and whether `options` is appropriate for the selected type.
Changing the available types later requires a reviewed schema and renderer
update so stored definitions and the UI remain compatible.

`FormSubmissionModel` stores supporting material for a request:
`definitionId` identifies the optional form definition, `submittedBy` the
respondent, `reason` the text explanation, and `attachmentEvidence` an array
of private upload paths for one or more supporting files. For example, an
administrator can explain why a late choice window is needed and attach a
medical letter and an authorization document. An instance's
`formSubmissionId` links that supporting submission to the approval request.
It does not select approvers or replace the WorkflowDefinition; many workflows
need no form at all. The subject remains the window, choice, or other business
record named by `subjectType`/`subjectId`. Controllers must verify tenant and
submitter ownership, validate the reason and files, and authorize private
downloads. The old open-ended `data` field is no longer part of this model;
Batch 3 now stores dynamic answers in the typed answers array, linked by
fieldKey to definitionId. Answer-type/option/required/upload validation remains
future controller work. previousSubmissionId preserves revisions without
overwriting submitted answers. See the [batch 3 design](designs/BATCH_03_REGISTRATION_CAMPAIGNS.md).

`WorkflowTaskModel` records the current step's actual assignee and decision.
Its numeric `step` and `orgunitId` match the definition's step, and
`assignedMembershipId` identifies the authorized human. `decidedBy`,
`decidedAt`, and optional `reason: multilingualOptional` capture the decision.
`decisionDocumentPath` is a private media-upload path; the service requires
it on approval/rejection according to that step's `documentRequirement`.
Tasks use `pending | approved | rejected`. One task per instance/step is
protected by a unique index. `AuditLogModel` must record assignment changes,
decision actions, and the final side effect; the workflow does not need a
separate decision or event collection.
The task indexes support both assigned-member queues and unit-level queues
using `tenantId + orgunitId + status + dueAt`.

The first approved task changes an instance from `pending` to `in_progress`
unless it is the last step, in which case it becomes `approved`. Every later
approval advances to the next numbered step; any rejection makes the instance
`rejected`. The service must update the task and instance atomically, reject
out-of-order or duplicate actions, enforce tenant/authorization checks,
resolve the next step's assignee, and perform the approved subject action
idempotently. For a choice window, that final action is publication. Models
alone do not execute this workflow or prevent a privileged direct database
write from bypassing it; controller/service endpoints must be built before
the feature is operational.

## Migration notes

This model change does not migrate existing MongoDB data or indexes. Before
deployment:

1. Preserve existing Student records and create one StudentIdentifier per known
   student number.
2. Remove `studentNumber`, `admissionDate`, and `studentStatus` only after
   their values have been mapped to identifiers and program enrollments.
3. Create a ProgramEnrollment for each real admission, with its own dates and
   status.
4. Create EnrollmentGroups for linked/integrated/concurrent records and apply the
   correct shared/independent numbering policy.
5. Map old media references to direct, access-controlled storage locations.
6. Remove obsolete MediaAsset and Position collections/indexes only through a
   reviewed database migration.
7. Remove obsolete `updatedBy` data only according to retention policy; ensure
   audit logging is operational first.
8. Reconcile and deliberately update database indexes. Requiring these model files
   does not run `syncIndexes()` or a migration.
9. For common-entry programs, create the historical ProgramPathwayVersion
   records and their version-specific edges. Assign each existing
   ProgramEnrollment the version that applied when its rules were established;
   do not assign the newest version to everyone. Backfill one dated
   StudentProgramPlacement per historical stage, preserve the original
   admission and identifier, and reconcile the current placement before
   enabling the one-active-placement index.
10. Convert earlier unversioned ProgramPathway rows into edges owned by
    historical versions. Retain published/retired versions used by students
    and update the old unique index on `tenantId + fromProgramId + toProgramId`
    to include `versionId` through a reviewed migration.
11. Create tenant-specific Cohort and StudyMode catalog records for existing
    `cohortCode` and `studyModeCode` values, reconcile spelling variants, and
    backfill `cohortId` and `studyModeId` on enrollments. Then retire the old
    text fields and their index. Remove unused `admissionNumber` values only
    after confirming whether they need archival retention.
12. Create tenant-specific EnrollmentGroupType records. Review every existing
    StudentEnrollmentGroup: its old `type` points to a ProgramType (such as
    Degree or Diploma), which does not identify whether the relationship is
    fast-track, dual-degree, or concurrent. Assign the correct
    `groupTypeId` from approved academic records or manual reconciliation.
    Do not automatically copy the old ProgramType ID or infer the group type
    from `studentNumberPolicy`. Remove the old `type` field only after this
    backfill is verified.
13. For the decision-point pathway change, inspect each existing
    ProgramPathwayVersion. Backfill `decisionProgramId` from `entryProgramId`
    for entry-stage versions. If an older whole-path version contains edges
    from multiple Programs, preserve it and all referenced edges as historical
    legacy data; do not reassign or delete already chosen placements. Publish
    new, stage-specific versions for future choices and use only versions whose
    edges match `decisionProgramId` for new decisions. Reconcile/backfill
    `decisionAt` from approved records where available; do not invent dates.
    Keep `StudentProgramEnrollment.pathwayVersionId` as admission history.
    Replace the old unique index on
    `tenantId + entryProgramId + version` with the new unique index on
    `tenantId + entryProgramId + decisionProgramId + version` via a reviewed
    migration after checking for duplicates and verifying any old, pre-change
    records. Requiring the model file does not drop the old database index.
14. Inventory existing BusinessRule, Workflow, WorkflowDefinition,
    WorkflowInstance, and WorkflowTask documents before deployment. Remove
    `applicabilityRuleId` from pathway versions and `ruleId` from workflow
    steps only after recording any policies still needed in approved choice
    windows or new workflow definitions. The old unused `WorkflowModel` and
    `BusinessRuleModel` source files were removed, **not** their MongoDB
    collections or historical data. Do not drop those collections until
    references, retention rules, and backups have been reviewed.
15. WorkflowDefinition documents that used `entryStep`, string step keys,
    `approveTo`/`rejectTo`, or approver group arrays need deliberate mapping
    to unique numeric `step` values and OrganizationUnit `orgunitId` refs.
    Reconcile old instances/tasks before changing their current-step and
    task-step fields; preserve decided-by identities, timestamps, and
    documents. Create the new partial idempotency index and task indexes via
    a reviewed migration, explicitly removing obsolete indexes only after
    data checks. Existing running workflows should finish on a compatible
    version or be migrated with an audited plan; do not reinterpret them
    silently. No choice windows or student preferences are backfilled without
    trusted historical application and decision evidence.
16. The `timeZone` field has been removed from PathwayChoiceWindowModel.
    Existing stored values, if any, do not affect the absolute `opensAt` and
    `closesAt` instants; remove obsolete data only through a reviewed
    migration. The new `rejected` status requires no automatic backfill;
    only explicitly denied publication requests should receive it.
17. Reconcile existing StudentPathwayChoice statuses before applying the
    four-value enum. `submitted` and `under_review` normally map to `pending`;
    `assigned` maps to `approved` only after verifying the selected option
    and resulting placement. Do not automatically map `withdrawn`: review its
    historical meaning and retain the record/audit evidence under an approved
    migration policy. The new schema does not rewrite stored documents.
18. Before retiring the PlatformAudit MongoDB collection, inventory its
    records and map them into AuditLog with `scope: "platform"`,
    `targetType`/`targetId` mapped to `entityType`/`entityId`, and a meaningful
    required `details` string. Preserve actor, outcome, reason, timestamps,
    and source lineage. Backfill existing AuditLog documents with
    `scope: "tenant"` only after checking whether any platform events were
    already written there. Create the new scoped indexes and retire the old
    indexes through a reviewed migration. Removing the PlatformAuditModel
    source file does not delete its collection or historical records.
19. The `metadata` field was removed from AuditLogModel. Existing stored
    metadata, if any, is not automatically copied into `details` or deleted.
    Review it for retention and migrate any important human-readable context
    deliberately before removing obsolete database fields.
20. Backfill `Person.tenantIds` from tenant-specific Student and UserPosition
    ownership and review each User's `personId` and TenantMembership records.
    Do not infer affiliation from a matching name or email alone. Deduplicate
    Person tenant IDs, verify representative tenant-scoped searches, and create
    the Person multikey indexes before switching identity endpoints to
    mandatory tenant filters. Existing records are not changed by the schema.
    If `User.tenantIds` was previously persisted, remove that obsolete field
    and its `user_tenant_lookup` database index through a reviewed migration;
    editing the model does not remove stored data or MongoDB indexes.
21. `PlatformRoleModel` and `PlatformAccessModel` are no longer registered.
    Removing their model files does not remove any existing MongoDB collections
    or historical grants. Review those records before archiving them, then
    define organization-admin and ordinary-permission behavior in routes and
    middleware before enabling the corresponding actions. `StaffAccessModel`
    has no administration-level field. Existing
    `isSensitivePermission` values should be reviewed as part of that work;
    the field is a label, not an enforcement mechanism.
22. `User.isSuperAdmin` defaults to `"no"`; existing accounts are not promoted
    by this schema change. Assign `"yes"` only through a restricted, audited
    administrative process after reviewing and removing ordinary StaffAccess
    permission grants. Revoke or rotate active sessions when
    changing the flag, and review any historical GIETEST super-admin values
    before mapping them to LIMS accounts. No existing MongoDB document is
    rewritten merely by adding this schema field.
23. `User.mustChangePassword` was replaced with `hasChangedPwd` (`"yes" |
"no"`, default `"no"`). These fields have different meanings: do not
    mechanically invert or copy the old Boolean. Review password-change
    history and account onboarding records to backfill `hasChangedPwd`, then
    remove the obsolete stored field through a reviewed migration. Existing
    database documents are not rewritten by changing the model.
24. StudentIdentifier now allows only `active | inactive`. Review any stored
    `retired` identifiers and deliberately map them to `inactive` before
    applying the new enum to updates of those records. Historical links and
    the unique tenant/student-number reservation remain intact. No index
    definition changes are required for this enum reduction.
25. Rename embedded `WorkflowDefinition.steps.personId` and
    `WorkflowTask.personId` to `orgunitId` only after confirming the stored IDs
    refer to OrganizationUnit records. Preserve historical tasks and decisions;
    do not transform actual Person IDs as though they were units. Create the
    new unit-queue index after the field backfill. For existing choice windows,
    backfill `approvalWorkflowDefinitionId` from the linked
    `approvalWorkflowInstanceId.definitionId` where the match is verified.
    Do not infer it from `choiceWorkflowDefinitionId`, which governs student
    submissions. Model changes do not migrate MongoDB documents or indexes.
26. Review existing `FormSubmission.data` objects before removing them. Map a
    verified textual explanation to `reason` and verified private upload
    locations to `attachmentEvidence`. Preserve any other answers under an
    approved retention/migration plan; they cannot be represented by these
    two fields. Model changes do not migrate or delete stored `data` values.
27. `StudentPathwayChoice.formSubmissionId` was removed. If existing choices
    contain it, verify the matching choice workflow instance and reconcile
    that reference to `WorkflowInstance.formSubmissionId` before retiring the
    old field. Do not silently discard reasons or evidence when an instance
    is missing. Editing the model does not remove stored MongoDB values.
28. `UserPosition.isPrimary` was removed and temporary-delegation fields were
    added. Review any former primary-position UI or reporting rules instead
    of silently choosing another appointment. Backfill
    `temporaryDelegateAssigned` and `delegated_personnel` only from verified
    appointment/delegation records, check same-tenant ownership, and create
    the new partial delegate-lookup index after reviewing existing data.
    Removing the schema field does not erase stored `isPrimary` values.
29. `StaffProfileModel` has been removed from the registered model catalog,
    but changing source files does **not** remove its MongoDB collection or
    historical data. Before enabling the new Person-linked appointment flow,
    inventory every StaffProfile and its UserPositions. Resolve each former
    `staffProfileId` to the verified `personId`, then backfill
    `UserPosition.personId`; review orphaned positions and staff profiles
    without appointments manually. Move any needed staff photo path to
    `Person.profilePictureAssetId` only after checking for conflicting Person
    or Student photos. Preserve source-system/person matching keys and audit
    history; do not reinterpret an old StaffProfile `externalId` as the
    appointment `externalId`. Remove persisted `TenantMembership.staffProfileId`
    and `ImportRow.result.staffProfileId` only in a reviewed migration that
    preserves historical traceability. Add the new Person/eligibility/source
    indexes and retire obsolete StaffProfile-based database indexes after
    checking query usage. There is no automatic collection drop or data
    migration in this model change.
30. Existing ImportTemplates with free-text `target` and `mappings.field`
    need a reviewed migration before the guided catalog is enabled. Create
    tenant-owned ImportTarget versions for supported business tasks, register
    their safe handlers and field keys, and map each old target to a verified
    `targetId`. Map each old database field string to an approved `fieldKey`
    only after checking its meaning; flag unknown or unsafe mappings for
    manual review. Preserve the old template's code/version and historical
    batches rather than silently changing the interpretation of a completed
    import. Retire obsolete published templates only after replacements are
    ready. Removing the old schema paths does not delete stored MongoDB data.
31. `ImportTarget.handlerKey` has been removed. Any persisted value is not
    automatically deleted by the model change. Review existing catalog codes
    and register their corresponding server import handlers by `code` before
    accepting uploads; do not execute an unrecognized code. Retire the old
    database field only through a reviewed cleanup if catalogs already exist.
32. `AccountTokenModel`, `AuthenticationIdentityModel`, `MfaFactorModel`,
    `AuthorizedSignatoryModel`, and the obsolete `SignatureAssetModel` are no
    longer registered. Removing their source files does not drop existing
    collections or remove stored documents. Review any historical account-token,
    external-login, MFA, authorization, or signature-asset records before
    retiring those collections. Move each active person's approved signature
    Base64 signature value to `Person.signature` after verification. Existing issued
    documents must retain their embedded `signatories[].signature` snapshots;
    do not regenerate historical documents from the current Person signature.
    Issuance controllers must verify route permission, tenant, appointment or
    institutional authority, and document scope before copying Person.signature.
33. Existing Delegation documents use `fromMembershipId`, `toMembershipId`,
    `validFrom`, `validUntil`, and `approvedBy`. The new schema does not convert
    them. Review each historical delegation, resolve its verified source
    UserPosition and delegator/delegatee User accounts, and map its tenant,
    organization unit, permission scope, dates, and decision evidence. Map
    `validFrom` to `startDate` and a verified `validUntil` to `endDate`; an
    absent old end date must be reviewed before treating it as open-ended.
    Reconcile legacy active or revoked records with activation/revocation
    actors and timestamps. Preserve any old `reason` in approved audit or
    archival evidence because it has no direct field in the replacement.
    Build the new indexes and retire the old membership-based database index
    only after backfill and query cutover; editing the model does not migrate
    stored records or indexes.
34. `SettingModel` has been removed from the registered model catalog. This
    source change does not delete an existing MongoDB settings collection;
    inventory and preserve any live values before retiring it. There is no
    replacement settings model in this phase.
35. Existing FormDefinition fields with a `type` outside `text`, `description`,
    `number`, `date`, `boolean`, `select`, `multiselect`, or `file` must be reviewed and mapped before
    saving them under the new enum. The model change does not rewrite stored
    form definitions.
36. Batch 1 adds four registered models and enhances CurriculumVersionModel.
    Review existing curricula, assign verified seriesCode values, and audit
    duplicates before building the new tenant/program/seriesCode/version unique
    index and retiring the old tenant/program/version index. Preserve existing
    curriculum IDs and student references. Metadata-only active curricula need
    explicit approved content before new automatic registration can use them;
    empty default arrays do not constitute a published course plan. No live
    backfill, index deletion, or database migration was run. See the
    [batch 1 deployment contract](designs/BATCH_01_CONTROLLER_CONTRACTS.md).
37. Before deploying the mandatory-only curriculum change, review stored
    requirementType/electiveGroups/electiveGroupId and completion flags. Assign
    an approved courseCategory to each requirement and obtain explicit decisions
    on formerly optional candidates; do not make all old candidates compulsory
    automatically. Preserve historical published records and student references,
    creating approved replacement revisions where needed. Removing fields in
    source code does not erase or migrate old MongoDB documents. No live
    migration or index change was run; no indexes referenced the removed fields.
38. Review stored prerequisiteGroups/anyOf content before moving to the flat
    prerequisites list. Obtain an approved decision about every former course
    alternative; do not silently turn historical OR choices into compulsory
    AND conditions. Preserve published history/student assignments and create
    an approved new revision where required. No live migration was performed.
39. Batch 2 registers GradingScaleVersionModel and AcademicPolicyVersionModel
    and adds academicPolicyVersionId plus a nonunique policy-lookup index to
    enrollment and placement. Publish institution-approved historical scale/policy
    versions and backfill legacy pins from verified admission/stage context;
    do not assign today's policy automatically. New records must be validated
    through future services. Build new version/source indexes after duplicate
    review and add both student lookup indexes without removing existing ones.
    No live migration, backfill, seed publication or syncIndexes was run. See
    the [batch 2 deployment checklist](designs/BATCH_02_CONTROLLER_CONTRACTS.md).
40. Batch 3 adds RegistrationCampaignModel and enhances shared forms and workflow
    routing. Review old form names/question labels for both required languages
    and structurally convert String options to approved value/label objects while
    preserving values, keys, IDs and historical meaning. Existing UI/API consumers
    need an explicit compatible rollout. Do not invent old dynamic answers or
    ownership; old support-only submissions remain valid with empty answers.
    Generic workflows can omit new routing fields. Build added indexes after
    duplicate review; preserve existing idempotency and task-uniqueness indexes.
    No live migration, syncIndexes, seed publication or dispatcher was run.
    See the [batch 3 deployment checklist](designs/BATCH_03_CONTROLLER_CONTRACTS.md).
41. Batch 3 group approvers now use approverOrgUnitIds -> OrganizationUnitModel
    instead of approverPositionIds -> UserPositionModel. If position-based campaign
    records exist, review their unit mappings against the exact workflow steps;
    do not automatically broaden formerly restricted staff pools to everyone in
    those units. Preserve published history and obtain authorization for the new
    unit-based policy. Existing task assignee/audit fields remain unchanged.
    No index referenced the removed selector; existing indexes remain valid.
    No live data conversion or index migration was performed.

From `server`, run:

```text
npm test
```

Batch 1 can also be checked independently:

```text
node --test tests/batch-01-schema.test.js
node --test --test-name-pattern="batch 1 persists" tests/model-design.test.js
```

Batch 2 can be checked independently:

```text
node --test tests/batch-02-schema.test.js
node --test --test-name-pattern="batch 2 persists" tests/model-design.test.js
```

Batch 3 can be checked independently:

```text
node --test tests/batch-03-schema.test.js
node --test --test-name-pattern="batch 3 persists" tests/model-design.test.js
```

Batch 2 tests cover schema registration/defaults/enums, nested IDs/references,
tenant-scoped version/source uniqueness, optional provenance, safe separate
scope-array indexes, exact historical policy/scale population after new
versions/retirement, and the unchanged one-active-placement constraint. They
do not implement or test the future academic-rule/controller engine.

Batch 3 adds 12 schema checks and 9 isolated database checks including their
parent. They cover typed answers/false values, translated choices, form history,
campaign scopes and revisions, publication/source uniqueness, group-unit
population, inbox queries, preserved workflow idempotency, guarded concurrent
claims and atomic cursor storage. Explicit fixture assignments are not a shipped
round-robin dispatcher, and conditional claims do not implement authorization.
The previously stale form-type assertion is updated in this form-design batch
to preserve the existing description and multiselect types. Verification on
2026-10-05: all 90 tests pass, including all batch 1/2 regressions and 21 new
batch 3 checks. Formatting checks pass for the touched model/catalog/test files
and batch 3 documentation. No live application database is used.

The model tests use an isolated local MongoDB database. They verify reference
registration, timestamps, enum-backed status fields, removal of obsolete
MediaAsset/Position references and `updatedBy`, direct media paths,
StudentIdentifier/EnrollmentGroup relationships, independent enrollment statuses,
later admissions with different identifiers/dates, combined student identity
and Person-linked staff appointments with course/advising eligibility,
Engineering-to-major-to-specialization history under one admission, mid-term
decision-point revisions that update undecided choices while preserving old
placements and edges, department approval definitions with the four instance
statuses, timed cohort and single-student windows, ranked preferences,
placement linkage, unified scoped audit records, guided import-target
references, friendly field-key suggestions and mapping checks, import result
references, tenant-scoped cohort/study-mode and enrollment-group-type
catalog lookups, shared Person tenant visibility through the User's `personId`
and tenant memberships, the account-level super-admin flag, Permission's sensitive
flag, absence of model-level administration classifications, and relevant
unique indexes, batch 1 calendar/term indexes, keyless embedded IDs, local-credit
curriculum requirements, mandatory major/supporting categories and corequisite
IDs, independent receiving-program credits,
course-version history across current-pointer changes, Person Base64 signature
storage, and removal of external-authentication,
MFA, token, signatory, and signature-asset models. They do not implement or test
the future Excel parser, preview UI, import write handlers, portal controllers,
course-teaching runtime services,
authentication/authorization endpoints, workflow executor, or transcript renderer.
