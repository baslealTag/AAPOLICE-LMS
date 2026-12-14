# Batch 1 controller implementation contracts

Recorded: 2026-10-03. Status: implementation reference for future controllers
and services, not implemented endpoints. The schemas are registered; they do
not implement authorization, cross-record validation, version immutability,
version allocation, scheduling, or publishing themselves.

Schema details: [Academic foundation](BATCH_01_ACADEMIC_FOUNDATION.md).
Implementation sequence: [Roadmap](../IMPLEMENTATION_PLAN.md).

## Common rules for every operation

- Obtain tenantId and createdBy from trusted authenticated context, never from
  an unrestricted request body. Scope every find, populate, update, and delete
  to the authorized tenant. AcademicLevelModel is a shared catalog; enforce
  allowed program levels instead of assuming it has a tenantId.
- Accept an explicit field allowlist. Reject removed/unknown keys such as
  events.key, studyPeriods.key, requirements.key, studyPeriodKey, ectsCredits,
  creditBasis, requirementType, electiveGroups, electiveGroupId, and removed
  completion flags, prerequisiteGroups, and anyOf rather than relying on
  Mongoose to silently discard them.
- Validate required business fields, multilingual names, finite numeric values,
  allowed enum values, dates, nested IDs, and all references. Business-required
  fields and cross-record rules deliberately are not custom schema validators.
- Controller validators still run for updateOne/findOneAndUpdate/bulkWrite;
  runValidators alone cannot enforce reference ownership or academic rules.
- Preserve automatic subdocument _ids when updating events, study periods,
  requirements, contact hours, and learning outcomes. Check uniqueness within each array and
  resolve an entry by ID, never by its current array position.
- Write AuditLogModel entries for material changes, including actor, tenant,
  subject, before/after data, and outcome. Do not add updatedBy.
- Reject empty sourceSystem/externalId, or a source identity with only one
  half. Scope unique-source conflicts to tenantId. importBatchId, if present,
  must reference the same tenant's authorized import batch.
- Catch duplicate-key errors as conflicts. Unique schema indexes become
  database guarantees only after they have been successfully built.
- Use expected __v for concurrent updates. optimisticConcurrency protects
  document save(), not arbitrary update queries. Direct updates must match
  the expected revision and increment it explicitly; return a conflict on loss.
- Use transactions for cross-record operations when the deployment supports
  them (MongoDB replica set or sharded deployment). Do not expose partial
  course/version creation. A standalone server requires a separately designed
  recoverable multi-write operation, not a claim of transaction support.

## Proposed controller responsibilities

Names below are suggestions for later implementation, not existing exports.

| Controller operation | Responsibilities |
| --- | --- |
| createAcademicYear / updateAcademicYear / listAcademicYears | Calendar-family selection, scope/date/count checks, safe correction of used calendars, date-derived timing |
| createAcademicTerm / updateAcademicTerm / listAcademicTerms | Parent-year ownership, regular-slot consistency, dates, event shapes, chronological listing |
| createCourse / listCourses / updateCourseIdentity / retireCourse | Course identity, owning unit, atomic first version, safe lifecycle/current-pointer management |
| createCourseVersion / listCourseVersions / setCurrentCourseVersion / retireCourseVersion | New academic revisions, version numbering, validity, immutable content, preserved syllabus files |
| createCurriculumDraft / updateCurriculumDraft / cloneCurriculumVersion | Family/series, mandatory course classification, preserved draft subdocument IDs, and new revision IDs |
| publishCurriculumVersion / retireCurriculumVersion / getCurriculumVersion | Complete academic checks, audited publication, pinned history, teach-out eligibility |

No model-specific public routes or extra permission records are created by
this batch. Route/middleware access follows the project's existing global,
organization, and normal permission administration conventions.

## AcademicYear and AcademicTerm rules

Require year calendarCode, code, both language names, valid startDate/endDate,
and a positive integer regularTermCount. Empty mode/level arrays mean all
within the declared scope. Validate owning unit and study-mode references in
the tenant. Normalize codes and prevent ambiguous calendar-scope matches.

Year and term endDate values are exclusive. Derive upcoming/current/past from
dates, without writing a status. Check dates against the selected calendar;
never hardcode Gregorian academic-year names, two semesters, or a fixed intake.

A term requires an existing parent year, code/name, dates within that year, and
isRegular. A normal term requires an integer regularTermNumber between 1 and
regularTermCount. A non-regular term must omit that number. The partial unique
index protects regular slots while allowing multiple differently coded summer,
resit, or other additional terms. List terms by startDate, then code.

Registration campaigns decide registration availability. Before a campaign
uses a calendar, verify all expected normal slots and any permitted overlaps.
Do not silently move a used semester beneath already approved registrations.

### Events

- hasDateRange=no: require date and reject/clear startDate and endDate.
- hasDateRange=yes: require startDate and endDate, reject/clear date, and check
  startDate <= endDate. Both event calendar dates are included.
- On partial edits, validate the merged resulting entry; a previous date must
  not survive a switch to a range. Pick one consistent institution date-only
  encoding and convert on input/output, rather than silently shifting days.
- Names are required; descriptions are optional. No custom key exists.
- IDs supplied for edits must already belong to that term. New entries receive
  new IDs. Bulk replacement must preserve IDs of retained entries.

## Course versus course-version updates

CourseModel is a stable code and owning department. CourseVersionModel stores
the exact academic title, description, outcomes, contact hours, and syllabus.

| Requested change | Required operation |
| --- | --- |
| Syllabus, outcomes, title, or teaching-content change | Create a new CourseVersion; never overwrite the assigned previous version |
| Default version for new catalog selection | Update Course.currentVersionId after checking tenant/course/status/validity |
| Owning department transfer or catalog retirement | Controlled audited Course update; preserve existing version/enrollment references |
| Course-code rename after use | Reject ordinary editing; require an explicit reviewed identity-migration policy |
| Mechanical's Dynamics credits change from 6 to 5 with unchanged syllabus | Create a new Mechanical CurriculumVersion requirement; no new CourseVersion is necessary |

For first creation, preallocate course/version IDs, validate both complete
records, and create them plus the currentVersionId link in one transaction.
Neither course nor course version has a draft state. Incomplete work must not
be exposed as an active catalog record.

To revise Dynamics V1, create V2 with the same courseId, version=2, and
previousVersionId=V1. Allocate version numbers safely under the unique
tenantId/courseId/version index; handle simultaneous requests as conflicts or
controlled retries. If eligible for current use, atomically change the course
pointer using its expected revision. A future-effective V2 must not replace
the current pointer early. No automatic timer/scheduler exists in these schemas.

Existing curricula remain pinned to V1. Selecting V2 for a curriculum requires
a new receiving curriculum revision or an explicit approved transition. The
retired flag and validity interval govern new/default selection, not invalidation
of historical assignments. Do not delete referenced course versions/files.

contactHours and learningOutcomes now use automatic subdocument _ids, not
custom keys. Preserve retained IDs when editing entries; academic changes to
active versions still require a new version. Hours must be finite nonnegative values.
Syllabus uploads must be authorized stored paths, not arbitrary filesystem
paths from callers. Preserve each version's original file bytes.

## Curriculum publication rules

Only draft curricula may change academic content. Require an existing tenant
program, code, seriesCode, positive integer version and regularTermsPerStudyYear,
appropriate levels/modes, dates if supplied, and a valid same-series predecessor.
Set publishedAt on first draft-to-active publication. Retiring does not unpin
existing students; preserve publishedAt and all published academic content.

Study periods have _id, name, studyYear, termNumber, isRegular, and sequence.
Validate positive integer year/sequence, unique sequences, unique regular
year/term slots, and normal term numbers within regularTermsPerStudyYear.
Additional periods can omit termNumber and still have a progression sequence.

Requirements have automatic _ids and exact courseVersionId references. Require
positive finite credits in local credit hours; there is no ECTS or creditBasis
field. Resolve each version's tenant and Course, and check new-use versus
approved teach-out eligibility. Prevent duplicate requirements for the same
course unless an explicit future academic policy allows them.

No studyPeriodKey or replacement course-to-period field exists. Requirements
are a curriculum-wide checklist. Future normal registration needs an explicit
course-to-period plan/approved default selection designed in batches 5/6 before
it can automatically suggest a semester's courses. Until then, do not guess
course placement from array order, CourseVersion, or the student's intake date.

### Course categories, prerequisites, and completion

- All requirements are mandatory. Require courseCategory to be major_compulsory
  or supporting_common. Both categories must be completed; supporting/common
  means an academic role, not an optional course. Do not infer category from an
  owning department or silently default imported records to major courses.
- Every prerequisites entry must have an approved prior pass; there are no OR
  groups. Reject missing/duplicate course IDs, invalid references, self-links,
  cycles, or accepted version IDs from a different Course. Empty accepted-version
  restrictions allow any approved passed version of that specific course; a
  nonempty list limits eligible versions, not the number of required courses.
  An empty prerequisites list means no prerequisite conditions. Check the
  student's approved academic history, not merely the existence of registration.
- Corequisites must be prior passes or concurrent registrations according to
  the future pinned academic policy. Schema references alone cannot enforce this.
- completionRequirements.minimumCredits is an overall curriculum/stage total,
  not an additional amount above earned required-course credits. Require all
  listed courses or formally approved substitutions/recognition, even if the
  minimum credit total is already reached. Check feasible totals. GPA and
  final graduation rules are later academic-policy responsibilities.
- Count an earned course once within a curriculum. Sharing one approved attempt
  across concurrent degrees requires separate per-enrollment credit applications;
  it does not duplicate the underlying assessment marks.

Cloning V1 to V2 creates a new curriculum ID and new study-period and requirement IDs.
Existing students and registrations continue to reference V1's original IDs.

### Corequisite demonstration

Suppose Physics Laboratory must accompany General Physics. Its requirement has
corequisiteCourseIds: [generalPhysicsCourseId], referencing CourseModel rather
than a particular CourseVersion or offering. If the student has not already
passed an approved General Physics version, the final proposed semester load
must include an eligible General Physics offering alongside the laboratory.
An empty array means no co-requisite conditions for this requirement.

Check the complete resulting load for enrollment and add/drop, not only the
new course. Dropping General Physics while retaining its dependent laboratory
must be rejected unless an approved prior pass or explicit exception satisfies
the rule. This link is directional; add the reverse condition only if the
institution also requires the theory course to accompany the laboratory. These
are future controller rules, not automatic Mongoose behavior.

## Import and deployment boundary

sourceSystem/externalId/importBatchId support provenance but do not add new
Excel targets or import handlers. Extend ImportTarget/ImportTemplate and the
trusted executor only after these controller/service contracts are implemented.
Imports must use the same version-creation and publication rules, not overwrite
active versions via an unrestricted model update.

Before deploying to a database containing curricula:

1. Inventory stored revisions and assign verified seriesCode values while
   preserving IDs/codes and existing student enrollment/placement references.
2. Review version uniqueness within tenant/program/series and source identities.
3. Populate approved academic content explicitly; the schema's empty arrays do
   not make an old active metadata-only curriculum complete. Restrict its use
   for new automatic registration until reviewed; preserve historical readers.
4. Build the new unique tenant/program/seriesCode/version index and verify it.
5. Replace the old tenantId_1_programId_1_version_1 database index in a reviewed
   migration; schema edits alone do not remove it. No drop/syncIndexes operation
   is run by this implementation.
6. Build/verify the new collections' indexes before enabling write endpoints.

For stored curricula predating the mandatory-only change, inventory old
requirementType/electiveGroups/electiveGroupId and completion flags. Obtain an
approved category for every course and an explicit decision about formerly
optional candidates; do not automatically convert all candidates to compulsory
requirements. Preserve original published documents in the audit/archive and
create a reviewed replacement curriculum revision where needed. Existing
student assignments must not be silently rewritten. No live migration is run.

The automated tests use an isolated temporary MongoDB instance and do not
connect to, migrate, or delete the application's real database.

For stored prerequisiteGroups/anyOf data, obtain academic approval before
converting alternatives into an all-required prerequisites list. Flattening an
old alternative group blindly would strengthen its historical requirements.
Preserve historical published content and student pins, creating an approved
new curriculum revision if the policy changes. No live conversion or index
change is performed; existing indexes do not reference the removed fields.
