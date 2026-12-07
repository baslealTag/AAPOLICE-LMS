# Batch 1 design: academic calendars, courses, and curricula

Design recorded: 2026-10-02; implemented: 2026-10-03. Status: batch 1 schemas
implemented. Four new models are registered and CurriculumVersionModel is
enhanced. Controllers, routes, migrations, and runtime academic operations are
not implemented by these schema changes; no existing database was migrated.

Related roadmap: [Model implementation plan](../IMPLEMENTATION_PLAN.md).
Related requirements: [REG-001](../tasks/REGISTRATION_AND_ENROLLMENT.md) and
[EL-001](../tasks/ELEARNING_AND_ONLINE_ASSESSMENT.md).
Controller implementation reference:
[Batch 1 controller contracts](BATCH_01_CONTROLLER_CONTRACTS.md).

## Review decisions recorded on 2026-10-03

The final implementation incorporates the review and the subsequent key/ECTS
removals. These source changes are not automatic database migrations.

| Concern | Implemented decision |
| --- | --- |
| AcademicTerm.sequence | Omit it; sort actual terms by startDate, with code as a tie-breaker. Keep regularTermNumber for the normal curricular slot. |
| AcademicYear/AcademicTerm.status | Omit it; derive upcoming/current/past from dates. Registration availability belongs to campaigns, not calendar status. |
| One-day versus multi-day events | Add hasDateRange with yes/no values and date or startDate/endDate fields; controllers enforce exclusive shapes. No custom event key. |
| Different receiving-program credits | Keep one owning Course and reusable CourseVersion; award credits on the receiving CurriculumVersion.requirements entry. |
| ECTS and creditBasis | Omit both; requirement.credits and all credit thresholds mean local credit hours only. ECTS is deferred. |
| Study-period/requirement keys | Omit key and studyPeriodKey. Retain automatic subdocument _ids; requirements do not prescribe a planned study period. |
| Course categories | All courses are mandatory. courseCategory is major_compulsory or supporting_common; elective groups/links and optional completion flags are removed. |
| Prerequisites | Replace prerequisiteGroups/anyOf with a flat prerequisites list; every listed course must have an approved prior pass. |
| syllabusPath | Keep an optional direct upload path to the version's preserved syllabus, not a link to ordinary changing course materials. |
| Draft courses/course versions | Omit draft; create complete records active. Keep active/retired lifecycle and preserve referenced historical versions. |
| Curriculum preparation | Keep its existing draft/active/retired lifecycle; a multi-course curriculum still needs a preparation/publication boundary. |

## Implementation order and relationships

1. AcademicYearModel
2. AcademicTermModel
3. CourseModel
4. CourseVersionModel
5. CurriculumVersionModel enhancement

An academic year contains actual dated academic terms. A Course has multiple
CourseVersions. A CurriculumVersion references exact CourseVersions and stores
its relative study periods separately. Later, CourseOfferingModel will join a CourseVersion to an
actual AcademicTerm, and StudentTermRegistrationModel will join a student's
enrollment/placement to that actual term and the relevant planned study period.

AcademicTerm is an actual university period, such as September 2026 to February
2027. A curriculum study period is a relative plan, such as the first term of the
second study year. They must not be represented by the same record. Student
progress and placement determine the planned period applicable to a registration;
the date or intake year alone does not establish progress.

## Common model conventions

All five models use the following fields and implementation conventions:

| Field/convention | Type and purpose |
| --- | --- |
| tenantId | ObjectId reference to OrganizationModel; required business scope |
| createdBy | ObjectId reference to UserModel; originating actor |
| sourceSystem | Optional String identifying an import/source namespace |
| externalId | Optional String identifying this record in that source |
| importBatchId | Optional ObjectId reference to ImportBatchModel |
| timestamps | Schema option providing createdAt and updatedAt |
| optimisticConcurrency | Schema option for version checking during document save; direct updates need explicit concurrency conditions in services |
| multilingual fields | Names use multilingualRequired; descriptions/instructions use multilingualOptional |
| status, where present | Closed lifecycle enum on Course, CourseVersion, and CurriculumVersion; calendar year/term have no generic lifecycle status |
| file fields | Direct String paths with comments identifying media upload fields |

Each model has an optional source-identity unique index on
`tenantId + sourceSystem + externalId`, with a partial filter requiring both
source fields to be Strings. Controllers must reject blank source identities
when supplied. Each source identifier describes one record, including one
particular version, not an entire version family.

Model implementation follows the existing order: import mongoose, import
multilingual helpers if needed, define the timestamped schema, define indexes,
define the model, and export it. No updatedBy field is added. Business-required
fields, numeric bounds, tenant consistency, nested identities, date ranges,
and state transitions are checked in controllers/services. The project's
multilingual helpers and requested enums remain part of the field definitions.
Cross-record rules, published-version immutability, and publish operations below
are controller contracts, not automatic behavior provided by these schemas.

## 1. AcademicYearModel

One actual academic year within a tenant calendar. Separate calendars can exist
for campuses or study modes with different term dates, without adding a sixth
CalendarModel in this batch.

| Field | Implemented type | Purpose |
| --- | --- | --- |
| calendarCode | String, trimmed/lowercase | Stable calendar family, such as regular_main or evening_main; uniqueness is tenant-scoped |
| code | String, trimmed/lowercase | Year identifier within that calendar, such as 2026_2027; its display format is institution-defined |
| name | multilingualRequired | Human-readable academic-year name |
| description | multilingualOptional | Additional calendar notes |
| organizationUnitId | Optional ObjectId -> OrganizationUnitModel | Unit/campus-specific calendar; absent means tenant-wide |
| studyModeIds | ObjectId[] -> StudyModeModel | Applicable study modes; empty means all modes within the declared scope |
| academicLevelIds | ObjectId[] -> AcademicLevelModel | Applicable levels; empty means all levels within the declared scope |
| startDate, endDate | Date | Actual year bounds, with an exclusive endDate |
| regularTermCount | Number | Expected normal term count: two semesters, three terms, or another configured number |

There is no hardcoded two-term registration rule. Summer/resit periods can exist
in the year without increasing regularTermCount. Names and calendar codes do not
need to be tied to Gregorian year numbering; actual dates are stored consistently
as Date values after the controller converts institution-entered dates.

Implemented indexes:

- Unique: `{ tenantId: 1, calendarCode: 1, code: 1 }`.
- Calendar selection: `{ tenantId: 1, calendarCode: 1, startDate: -1 }`.
- Campus/unit selection: `{ tenantId: 1, organizationUnitId: 1, startDate: -1 }`.
- Study-mode selection: `{ tenantId: 1, studyModeIds: 1, startDate: -1 }`.

Services must resolve a single calendar for the program/campus/mode context and
reject ambiguous scope overlaps. A year does not need a stored
draft/active/closed status: upcoming, current, and past can be derived from its
dates, while registration availability belongs to registration campaigns.
Controllers must check that its regular terms are complete before allowing a
campaign or other operation to use it. Dates and scope can be corrected before
use; changes to a used calendar require controlled review and audit. Calendar
dates are operational dates, rather than immutable academic-content versions.
If true cancellation must later be recorded, model that explicit exception and
its audit trail rather than overloading ordinary chronological status.
The administrator selects an existing calendarCode or explicitly creates a new
calendar family; controllers must normalize that code and verify family scope
consistency across years, rather than letting a typo create a silent new family.

## 2. AcademicTermModel

One actual dated semester, term, summer period, or other teaching/registration
period within an AcademicYear.

| Field | Implemented type | Purpose |
| --- | --- | --- |
| academicYearId | ObjectId -> AcademicYearModel | Parent year; inherit its calendar scope |
| code | String, trimmed/lowercase | Stable identifier in that year, such as semester_1 or summer |
| name | multilingualRequired | Display label, such as First Semester or Third Term |
| description | multilingualOptional | Optional period notes |
| isRegular | yes / no; default yes | Whether the period counts toward the year's regularTermCount |
| regularTermNumber | Optional Number | Normal slot 1, 2, 3, etc.; absent for an additional/non-regular period |
| startDate, endDate | Date | Actual bounds; endDate is exclusive |
| events | Embedded array, described below | Calendar events such as holidays or exam periods |

Each events entry has an automatic `_id`, `name: multilingualRequired`, optional
`description: multilingualOptional`, `hasDateRange: String` with enum
`["yes", "no"]` and default `"no"`, and one of these date shapes:

- `hasDateRange: "no"`: `date: Date` for a one-day event; `startDate` and
  `endDate` are absent. Example: graduation day on 2027-07-10.
- `hasDateRange: "yes"`: `startDate: Date` and `endDate: Date` for a multi-day
  event, with both calendar days included; `date` is absent. Example: exam week
  from 2027-01-18 through 2027-01-24.

Controllers enforce exactly one date shape, chronological order, and the
institution's consistent date-only convention. Use events._id, not an array
position or custom key, to identify an event for editing. Event dates are
calendar information; a test's actual availability
and deadline still belong to its assessment configuration.

For example, the following two entries belong to the same events array. Dates
are shown as readable calendar dates; controllers convert them to the chosen
consistent Date representation when saving:

```js
[
  {
    name: { en: "Registration orientation", am: "የምዝገባ ገለጻ" },
    hasDateRange: "no",
    date: "2026-09-21",
  },
  {
    name: { en: "Final examinations", am: "የመጨረሻ ፈተናዎች" },
    hasDateRange: "yes",
    startDate: "2027-01-18",
    endDate: "2027-01-24",
  },
]
```

Switching hasDateRange must also clear the fields for the previous date shape;
the controller must not leave an old single date beside the new range.

Implemented indexes:

- Unique code: `{ tenantId: 1, academicYearId: 1, code: 1 }`.
- Unique regular slot: `{ tenantId: 1, academicYearId: 1, regularTermNumber: 1 }`,
  partial filter for `isRegular: "yes"` and a numeric regularTermNumber.
- Chronological lookup: `{ tenantId: 1, academicYearId: 1, startDate: 1, code: 1 }`.
- Tenant date lookup: `{ tenantId: 1, startDate: -1 }`.

Term bounds must fit the year. A regular slot must be within regularTermCount;
non-regular periods must not claim that slot. Calendar terms can be ordered by
startDate, with code breaking ties, so a separate term sequence adds another
number to maintain without resolving any academic rule. The regularTermNumber
still identifies curricular slots 1, 2, and 3; summer may have no slot. There
is no generic term status: current/past comes from dates and registration
opening/closing belongs to its campaign. Before use, services validate expected
normal slots and any permitted overlaps. Registration windows belong to
RegistrationCampaignModel in batch 3 and are not duplicated on this model.

## 3. CourseModel

Stable academic course identity, for example MATH101. Names, contact hours,
and syllabus details live in its CourseVersions. Awarded credit values belong
to the receiving curriculum's requirement, not to this shared identity.

| Field | Implemented type | Purpose |
| --- | --- | --- |
| code | String, trimmed/lowercase | Stable course code; unique within a tenant |
| organizationUnitId | ObjectId -> OrganizationUnitModel | Department/unit responsible for the course |
| currentVersionId | ObjectId -> CourseVersionModel; controller-required before exposure | Default currently eligible version for new catalog selections |
| status | active / retired; default active | Whether new use of the course identity is permitted |

The catalog displays the code and populates currentVersionId for the current
title. Official and historical records display their pinned CourseVersion title.
A course code is not renamed after use without an explicit migration policy.
Retiring a course prevents new default selections but preserves historical use.

Implemented indexes:

- Unique: `{ tenantId: 1, code: 1 }`.
- Department catalog: `{ tenantId: 1, organizationUnitId: 1, status: 1, code: 1 }`.

currentVersionId must belong to this course and tenant. Course and its first
active version are created together as a complete unit of work, with the pointer
set before the course is exposed in catalog queries. Thus no persistent draft
state is needed. A future-effective new version can exist without becoming the
current pointer until its validFrom date. Retiring the course only stops new
selection; updating the current pointer does not update any curriculum or
student record.

## 4. CourseVersionModel

A numbered, preserved definition of a Course's academic content. One version
may be reused by different receiving programs with different awarded credits.

| Field | Implemented type | Purpose |
| --- | --- | --- |
| courseId | ObjectId -> CourseModel | Stable course identity |
| version | Number | Version number within the course |
| name | multilingualRequired | Historical course title |
| description | multilingualOptional | Course description/content summary |
| academicLevelIds | ObjectId[] -> AcademicLevelModel | Intended academic levels |
| contactHours | Embedded array | Automatic _id, optional multilingual name, and totalHours for lecture/lab/tutorial or other teaching activities; no custom key |
| learningOutcomes | Embedded array | Automatic _id and multilingualRequired description for each learning outcome; no custom key |
| syllabusPath | Optional String | Syllabus media upload path |
| validFrom, validUntil | Optional Date | Default eligibility interval for selecting a new version |
| previousVersionId | Optional ObjectId -> CourseVersionModel | Predecessor from the same course |
| status | active / retired; default active | Version lifecycle |

`syllabusPath` is a direct stored-file path, for example
`uploads/syllabi/dynamics-v1.pdf`, rather than a MediaAssetModel reference. The
file is an upload field; the API must enforce access to private syllabus files.
Changing a syllabus materially creates a new CourseVersion with a new path.
The referenced file must also be preserved rather than overwritten: a versioned
record pointing to a replaced PDF would not preserve the original syllabus.
The syllabus describes the course's topics, outcomes, teaching plan, and related
academic expectations. Weekly notes, readings, and other changing delivery
resources belong to CourseLearningMaterialModel in batch 8A instead.

An active version's academic fields become immutable. Creation validates the
complete version and makes it active immediately; unfinished editing can remain
in the administrator's form without a stored draft. A separate publishedAt would
duplicate createdAt in this design, so it is omitted. `validFrom` still controls
when the version becomes eligible for new use. Retired versions remain usable
for their already assigned curricula and
approved teach-out; default validity dates do not invalidate historical
references. Multiple versions can be retained for different existing cohorts.

ECTS is not implemented. There is no ectsCredits or creditBasis field. All
curriculum requirement credits, completion totals, and
future registration-credit snapshots mean local credit hours. If another unit
is introduced later, its design must explicitly preserve the unit of old
records; historical local values must not be silently reinterpreted.

Implemented indexes:

- Unique: `{ tenantId: 1, courseId: 1, version: 1 }`.
- Version selection: `{ tenantId: 1, courseId: 1, status: 1, validFrom: -1 }`.
- English title lookup: `{ tenantId: 1, status: 1, "name.en": 1 }`.
- Amharic title lookup: `{ tenantId: 1, status: 1, "name.am": 1 }`.

Title indexes support compatible equality/prefix queries; they do not promise
arbitrary substring search. Versioned course prerequisites are represented in
the curriculum below because different programs may impose different rules.
Assessment components/weights belong to AssessmentSchemeVersionModel in batch
8B, and grade bands belong to GradingScaleVersionModel in batch 2.

## 5. CurriculumVersionModel enhancement

Preserve existing tenantId, programId, code, version, name, validFrom, validUntil,
status, and createdBy. Existing student enrollments and placements keep their
curriculumVersionId references. Add the common provenance fields and the
following configuration.

| New field | Implemented type | Purpose |
| --- | --- | --- |
| seriesCode | String, trimmed/lowercase | Stable curriculum family inside the program, such as ee_regular or ee_evening |
| description | multilingualOptional | Curriculum notes |
| academicLevelIds | ObjectId[] -> AcademicLevelModel | Levels covered by this curriculum; must belong to the program's allowed levels |
| studyModeIds | ObjectId[] -> StudyModeModel | Applicable study modes; different structures use separate series |
| regularTermsPerStudyYear | Number | Planned two-semester, three-term, or other normal study-year structure |
| studyPeriods | Embedded array | Relative study-year/term sequence within this curriculum |
| requirements | Embedded array | All courses are mandatory, classified as major/compulsory or supporting/common, and pinned to exact CourseVersions |
| completionRequirements | Embedded object | minimumCredits for this curriculum/stage; all listed courses must also be completed under approved academic policy |
| previousVersionId | Optional ObjectId -> CurriculumVersionModel | Previous version in the same program/series |
| publishedAt | Optional Date | First activation/publication time |

code remains a unique identifier for the particular curriculum revision, for
example ee_regular_2026_v1. seriesCode groups that revision with ee_regular_2026_v2.
Existing code-based imports can keep resolving a particular revision. The
version sequence is per series, allowing version 1 of both a regular semester
curriculum and an evening three-term curriculum in the same Program.

### studyPeriods entries

| Field | Purpose |
| --- | --- |
| _id: automatic ObjectId | Identifies the embedded study period; no custom key |
| name: multilingualRequired | Display label |
| studyYear: Number | Relative study year within this curriculum/stage |
| termNumber: optional Number | Regular term position in the study year |
| isRegular: yes/no | Allows a planned additional period, such as summer internship |
| sequence: Number | Unique progression order within this curriculum |

Study year is relative to the curriculum/stage. A first major-study year after a
foundation stage is not necessarily the student's first year at the university.
Actual year-level/class placement is handled by the later registration and
class-group models. Normal termNumber values must fit regularTermsPerStudyYear.
Unlike AcademicTerm, this relative plan needs `sequence`: its order cannot be
inferred from real calendar dates before a student reaches those periods. For
example, the first year's second term follows its first term even when
different cohorts take those stages in different actual years.

### requirements entries

| Field | Purpose |
| --- | --- |
| _id: automatic ObjectId | Identifies the embedded requirement for later academic/registration snapshots |
| courseVersionId: ObjectId -> CourseVersionModel | Exact title, syllabus, and course identity for the requirement |
| credits: Number | Local credit hours this receiving curriculum awards for completing the course; required by controller |
| courseCategory: major_compulsory/supporting_common | Academic purpose of a required course, not an optional-versus-required distinction; no default to silently classify imported history |
| academicLevelId: optional ObjectId -> AcademicLevelModel | Level/stage tagging for integrated curricula when applicable |
| prerequisites: embedded array | Each entry has courseId and acceptedCourseVersionIds; every listed course must be passed before enrollment |
| corequisiteCourseIds: ObjectId[] -> CourseModel | Courses that must be passed already or taken together under the later registration policy |

Neither requirements nor studyPeriods has a custom key or studyPeriodKey.
Requirements are a curriculum-wide list, not a per-semester course plan. This
batch deliberately does not store which planned period contains each course.
Future course offerings and registration/advisor decisions determine actual
term selections. A future automatically suggested normal semester load will
need an explicitly designed course-to-period plan; it must not infer one from
array order or promise that this removed relationship exists.

Mongoose assigns automatic _ids to events, studyPeriods, requirements,
contactHours, and learningOutcomes. Preserve those IDs when editing existing entries.
Future registrations must pin both curriculumVersionId and requirements._id.
When cloning a curriculum revision, generate new embedded IDs. Prior student
records continue to reference the original revision and its requirement IDs.

Each prerequisites entry has courseId and acceptedCourseVersionIds. Every
entry is required: Mathematics I AND Physics I must be passed when both are
listed. There are no alternative-course groups or anyOf fields. An empty
prerequisites array means this course has no prerequisites.

Empty acceptedCourseVersionIds means any institution-approved passed version
of that specific Course is acceptable. A nonempty list restricts the allowed
versions of that same course; it does not require passing multiple editions of
one course and does not make another listed prerequisite optional. Prerequisites
can reference prior foundation-stage courses without duplicating them.
Higher grade thresholds and approved exceptions belong to future pinned academic
policy. Future controllers must check every prerequisite; the schema stores
the list but does not evaluate passes or enforce enrollment eligibility.

The published requirement, not a global CourseVersion field, determines the
awarded credits. Thus a Mechanical Engineering curriculum can award 6 local
credit hours for Dynamics while an Electrical Engineering curriculum awards 4
for the very same CourseVersion. Each requirement's credits become immutable
on curriculum publication. A later course registration/result must pin the
applicable curriculum requirement and its awarded credits so subsequent
curriculum changes do not rewrite academic history. A later substitution or
credit recognition must preserve the original requirement and the student's
approved alternative in later academic-recognition records. If the teaching
content/outcomes genuinely differ between departments, use a different
CourseVersion or Course rather than treating credit value as the only difference.
Contact hours describe the delivered teaching workload, not necessarily the
receiving program's awarded credits. If Electrical receives a shorter or
substantively different Dynamics syllabus, it should reference the appropriate
content version, even though the owning department can remain Mechanical.

The controller selects credits from the student's pinned receiving curriculum
and requirement, not simply from the Course's owning organization unit. This
also supports two programs in the same department awarding different credits.
A credit-only change creates a new receiving curriculum revision; it does not
require a new course-content version when the syllabus stays the same.

### Mandatory course categories and completion

There is no elective concept. Both major_compulsory and supporting_common
courses are required for curriculum completion. Dynamics may be major_compulsory
in Mechanical Engineering while Mathematics or Communication Skills may be
supporting_common. Classification belongs to the receiving curriculum, so the
same course can have different academic purposes in different programs.

Local credit hours apply to all calculations. Publication rejects requirements
without a positive credits value or an explicitly assigned valid courseCategory.
Completion requires every listed course (or a formally approved equivalent)
and the overall minimumCredits. There is no switch that permits ignoring common
courses or selecting only some requirements. Completion totals include actual
earned credits once. Registration-load
checks likewise use the student's applicable curriculum requirement credits,
not a universal number on the course or offering.
If one completed course attempt satisfies two concurrent degrees, keep one
attempt/grade and record each degree's separate requirement fulfillment and
credit award; never multiply a student's score record simply to express two
curriculum credit values.
Later registration/result design must therefore preserve credit applications
per enrollment/curriculum requirement, rather than assuming one credit snapshot
can describe every degree using a shared attempt. A shared Dynamics attempt
could fulfill Mechanical's 6-credit requirement and Electrical's 4-credit
requirement only when explicitly approved for both. Each transcript and
credit-weighted calculation uses its own approved application. Within one
curriculum, the same earned credits must not be counted twice merely because
the course appears in two requirement positions.

completionRequirements apply to this curriculum or placement stage. A
transitional Engineering curriculum can define stage completion even when its
Program is not an award destination. Final award/graduation decisions across
foundation, major, and specialization histories use later academic policy,
credit recognition, and graduation models; the first batch does not assume that
all curricula are final degrees.

For clarity, consider a four-year Mechanical curriculum with two regular terms
per study year, using local credit hours:

- `regularTermsPerStudyYear: 2` describes the curriculum's expected rhythm; it
  is not the current year's number of actual dated AcademicTerms.
- `studyPeriods` might include Year 1 Term 1 through Year 4 Term 2 with relative
  study years, term numbers, progression sequence, and automatic _ids.
- `requirements` might list Dynamics as major_compulsory with credits=6 and
  Mathematics as supporting_common with credits=3. Both must be completed.
  The list does not assign courses to particular planned terms.
- `completionRequirements` specifies an overall minimum credit total; completion
  also requires all listed courses, including the supporting/common category.

For a small demonstration, Dynamics=6 and Mathematics=3 give a total of 9 local
credit hours. A completion minimum of 9 does not allow Mathematics to be skipped
by earning extra credits elsewhere. An illustrative full curriculum minimum of
120 credits means 120 across the complete curriculum, not an extra 120 on top.
GPA, academic standing, and other award conditions remain the responsibility of
the later versioned academic policies and graduation process.

For a three-term curriculum, `regularTermsPerStudyYear: 3` and its planned
periods use term numbers 1, 2, and 3. When matching a student's curriculum to
an actual AcademicYear, the service must check that its regularTermCount and
calendar scope support the curriculum's planned regular-term structure.

### Index enhancement

- Retain unique `{ tenantId: 1, programId: 1, code: 1 }` for the particular
  revision identifier.
- Replace unique `{ tenantId: 1, programId: 1, version: 1 }` with
  `{ tenantId: 1, programId: 1, seriesCode: 1, version: 1 }`, unique.
- Add `{ tenantId: 1, programId: 1, status: 1, validFrom: -1 }` for selection.
- Add `{ tenantId: 1, programId: 1, studyModeIds: 1, status: 1 }` for mode scope.
- Add `{ tenantId: 1, "requirements.courseVersionId": 1 }` for impact queries.
- Add the partial source-identity index described in the common conventions.

The schemas are registered through server/models/index.js. Their formatting
uses the installed Prettier formatter, equivalent to the editor formatting
command. Schema and isolated-database tests live in
server/tests/batch-01-schema.test.js and server/tests/model-design.test.js.

Each compound multikey index contains only one array path. Duplicate nested IDs,
duplicate requirements, valid references, and prerequisite cycles are checked
when publishing; ordinary schema indexes cannot enforce all of these rules.

### Historical behavior and migration considerations

An active curriculum's academic requirements become immutable. To change course
versions, planned periods, course categories, or completion requirements, create a
new curriculum version in the same series. Existing enrollment and placement
references remain pinned. A retired version remains readable and applicable to
its existing students. New students receive the applicable new version; a
student transfer to another version is an explicit academic decision.

Before schema implementation on existing data, assign a verified seriesCode to
each stored curriculum. Preserve existing IDs/codes and replace the old
program-wide version index only after resolving series/version duplicates. A
source-code change alone will not remove the old MongoDB unique index. Existing
import handlers can keep using the particular code; future family-based import
selection must supply seriesCode and version explicitly.

## Demonstration

| Record | Example values | Meaning |
| --- | --- | --- |
| AcademicYear AY_REG_26 | calendarCode=regular_main, code=2026_2027, regularTermCount=2 | Regular semester calendar |
| AcademicTerm REG_S1 | academicYearId=AY_REG_26, regularTermNumber=1, isRegular=yes, event exam_week hasDateRange=yes with startDate/endDate | Actual first semester; exam week spans days |
| AcademicTerm REG_S2 | academicYearId=AY_REG_26, regularTermNumber=2, isRegular=yes, event graduation_day hasDateRange=no with date | Actual second semester; graduation is one day |
| AcademicTerm REG_SUMMER | academicYearId=AY_REG_26, isRegular=no | Additional summer period; regular count stays two |
| AcademicYear AY_EVE_26 | calendarCode=evening_main, code=2026_2027, regularTermCount=3 | Separate three-term calendar |
| Course DYN | code=dyn201, organizationUnitId=Mechanical Department, currentVersionId=DYN_V1 | One shared course owned by Mechanical |
| CourseVersion DYN_V1 | courseId=DYN, version=1, syllabusPath=uploads/syllabi/dynamics-v1.pdf | Same course content for receiving programs |
| Curriculum MECH_V1 | seriesCode=mech_regular, requirement references DYN_V1 with credits=6 | Mechanical students earn 6 credit hours |
| Curriculum EMECH_V1 | seriesCode=emech_regular, requirement references DYN_V1 with credits=6 | Electromechanical students also earn 6 |
| Curriculum ELEC_V1 | seriesCode=elec_regular, requirement references DYN_V1 with credits=4 | Electrical students earn 4 |
| Curriculum CIVIL_V1 | seriesCode=civil_regular, requirement references DYN_V1 with credits=3 | Civil students earn 3 |
| CourseVersion DYN_V2 | courseId=DYN, version=2, syllabusPath=uploads/syllabi/dynamics-v2.pdf | Revised syllabus/content for later curricula, not a global credit change |
| Curriculum EE_EVE_V1 | seriesCode=ee_evening, code=ee_evening_2026_v1, version=1, regularTermsPerStudyYear=3 | Separate evening curriculum |

The identifiers in this example stand for actual ObjectIds. Names, validity dates,
course outcomes, and other common fields would also be populated on real records.

Hana's Mechanical Engineering placement pins MECH_V1 and its DYN_V1 requirement,
so passing Dynamics earns 6 local credit hours. Meron's Electrical placement
pins ELEC_V1 and the same DYN_V1, but passing it earns 4. Those different
awards do not require duplicate Course records. If the syllabus changes to
DYN_V2, a new curriculum revision may reference it; Hana's already assigned
curriculum and awarded credits remain unchanged. A program with a three-term
evening structure selects EE_EVE_V1 and its matching actual calendar. A
student's Engineering -> Electrical -> Computer Engineering route keeps a
curriculum pin for each existing placement stage.

## Next design boundary

Batch 2 now implements grading scales and academic-policy version schemas,
including credit limits and progression/GPA configuration, with exact policy
pins on enrollment and placement. See the
[batch 2 design](BATCH_02_ACADEMIC_POLICIES.md) and
[future controller contracts](BATCH_02_CONTROLLER_CONTRACTS.md). These schemas
do not execute grading/approval rules. Batch 3 now implements registration campaign
schemas and typed dynamic-answer storage with embedded review teams; see its
[design](BATCH_03_REGISTRATION_CAMPAIGNS.md) and
[future controller plan](BATCH_03_CONTROLLER_CONTRACTS.md). Actual course offerings, instructor/advisor assignments,
registration, and assessment execution use this foundation in their later batches.
