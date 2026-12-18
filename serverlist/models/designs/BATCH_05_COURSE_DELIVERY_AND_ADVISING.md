**Purpose Of The Model (StudentClassGroupModel):** is a class/section of one program stage in one actual term, such as Electrical Engineering Year 4, Class A.

**Purpose Of The Model (CourseOfferingModel):** is one course version actually taught in one term as a section, with its capacity and the class groups it is planned for.

**Purpose Of The Model (TeachingAssignmentModel):** is a course-eligible staff appointment teaching an offering, with its role and teaching permissions.

**Purpose Of The Model (StudentAdvisingAssignmentModel):** is an advising-eligible staff appointment assigned to one student enrollment, class group or cohort for a period.

# Batch 5: class groups, course offerings, teaching and advising

Status: **proposed design, 2026-12-14. Not yet agreed or implemented.**
Four new models, in order: StudentClassGroupModel -> CourseOfferingModel ->
TeachingAssignmentModel -> StudentAdvisingAssignmentModel. No existing schema
changes. Depends on batch 1 (terms, courses, curricula) and batch 4 (students
reach an enrollment). Catalog after batches 4-5: 61 models.

See the [roadmap](../IMPLEMENTATION_PLAN.md), [REG-001](../tasks/REGISTRATION_AND_ENROLLMENT.md)
and [EL-001](../tasks/ELEARNING_AND_ONLINE_ASSESSMENT.md). Common conventions
(tenantId, multilingual helpers, yes/no enums, createdBy, timestamps,
optimisticConcurrency, import provenance, no updatedBy) are the same as
[batch 4](BATCH_04_ADMISSION_AND_INITIAL_REGISTRATION.md).

## Model responsibilities

| Model                          | What it stores                                                                                         |
| ------------------------------ | ------------------------------------------------------------------------------------------------------ |
| StudentClassGroupModel         | A class/section of one program stage in one actual term, such as fourth-year Electrical, Class A        |
| CourseOfferingModel            | One CourseVersion actually taught in one term, as a section, with capacity and the curricula it serves |
| TeachingAssignmentModel        | An eligible UserPosition teaching an offering, with role and teaching permissions                      |
| StudentAdvisingAssignmentModel | An advising-eligible UserPosition assigned to one enrollment, class group or cohort for a period       |

CohortModel stays the intake. A class group is not an intake and an intake is
not a class.

## Key decision: the normal-term course plan

Batch 1 removed course-to-period keys from curricula, so something must say
which courses a student takes in a normal term. **Proposal:** the class group
pins its curriculum version and the curriculum studyPeriod it is studying, and
each CourseOffering lists the class groups it is planned for. The default normal
load for a student is then "the open offerings planned for my class group this
term". The registrar builds that plan each term when creating offerings, so no
curriculum schema changes and nothing is inferred from array order.

## StudentClassGroupModel fields

| Field                            | Meaning                                                                           |
| -------------------------------- | --------------------------------------------------------------------------------- |
| tenantId                         | Owning OrganizationModel                                                          |
| code                             | Trimmed lowercase, unique per tenant and term, such as ee-y4-a-2027s1             |
| name                             | multilingualRequired, such as "Electrical Engineering Year 4, Class A"            |
| academicTermId                   | AcademicTermModel the group exists for                                            |
| programId                        | ProgramModel                                                                      |
| curriculumVersionId              | CurriculumVersionModel the group follows                                          |
| studyPeriodId                    | Embedded curriculum studyPeriods \_id (no ref): relative year/term being studied  |
| academicLevelId / studyModeId    | AcademicLevelModel / StudyModeModel                                               |
| campusId / organizationUnitId    | Campus and responsible department (OrganizationUnitModel)                         |
| cohortIds                        | CohortModel[] intakes normally placed here, default []                            |
| sectionLabel                     | Trimmed String, such as A or B                                                    |
| capacity                         | Optional Number                                                                   |
| previousClassGroupId             | The same students' group in the previous term (Year 3 Class A)                    |
| status                           | draft / active / closed / cancelled, default draft                                |

Membership is not stored as an array here. A student is in a class group
through StudentTermRegistration.classGroupId (batch 6), which keeps history per
term and avoids an unbounded array. Moving a student between groups is an
audited change to that registration.

Indexes: unique tenant/term/code; tenant/term/program/studyPeriod/status;
tenant/term/campus/mode; tenant/cohortIds/term; tenant/previousClassGroupId.

## CourseOfferingModel fields

| Field                     | Meaning                                                                                       |
| ------------------------- | --------------------------------------------------------------------------------------------- |
| tenantId                  | Owning OrganizationModel                                                                      |
| code                      | Trimmed lowercase, unique per tenant/term, such as eeng4101-a                                 |
| academicTermId            | AcademicTermModel                                                                             |
| courseId / courseVersionId| CourseModel and exact CourseVersionModel taught                                               |
| offeringUnitId            | OrganizationUnitModel that delivers it (may differ from the student's department)             |
| campusId / studyModeId    | Where and in which mode it runs                                                               |
| sectionLabel              | Trimmed String                                                                                |
| deliveryMode              | in_person / online / blended, default in_person                                               |
| classGroupIds             | StudentClassGroupModel[] the offering is planned for, default []                              |
| curriculumRequirements    | Embedded, default []: curriculumVersionId + requirementId pairs this offering satisfies       |
| capacity                  | Number; null means unlimited                                                                  |
| enrolledCount             | Number, default 0; system counter changed only with course registrations, for atomic capacity |
| startDate / endDate       | Optional, default to the term                                                                 |
| status                    | planned / open / closed / in_progress / completed / cancelled, default planned                |

curriculumRequirements entries have no \_id. They only say which requirement an
enrollment in this offering can count toward. Awarded credits still come from
the requirement in the student's own pinned curriculum at registration, not
from the offering. Capacity is enforced with a conditional increment of
enrolledCount (`enrolledCount < capacity`) inside the registration transaction.

The assessment scheme is linked from AssessmentSchemeVersionModel in batch 8B,
so no field is added here now.

Indexes: unique tenant/term/code; unique tenant/term/courseVersion/campus/mode/
sectionLabel; tenant/term/classGroupIds/status; tenant/term/offeringUnit/status;
tenant/courseId/term; source provenance partial unique.

## TeachingAssignmentModel fields

| Field              | Meaning                                                                                             |
| ------------------ | --------------------------------------------------------------------------------------------------- |
| tenantId           | Owning OrganizationModel                                                                            |
| courseOfferingId   | CourseOfferingModel                                                                                 |
| userPositionId     | UserPositionModel appointment with courseEligible = yes, valid for the period                       |
| userId             | UserModel copied from the appointment for fast access checks                                        |
| role               | primary_instructor / co_instructor / lab_instructor / tutor / teaching_assistant / grader           |
| components         | String[] of lecture / lab / tutorial / practical, default [] (all)                                  |
| classGroupIds      | Subset of the offering's groups, default [] (all of them)                                           |
| permissions        | Singleton (no \_id) of yes/no: manageMaterials, manageAssessments, grade, submitGrades, takeAttendance |
| workloadHours      | Optional Number                                                                                     |
| startDate / endDate| Validity; substitutes use a short range                                                             |
| substituteForId    | TeachingAssignmentModel being covered                                                               |
| status             | active / ended / cancelled, default active                                                          |
| assignedBy         | UserModel, following the UserPositionModel field name                                               |

permissions defaults follow the role: primary instructors get all yes, graders
get grade only. submitGrades (official grade report, batch 9) stays with the
primary instructor unless explicitly granted. A person who studies and teaches
keeps one Person/User; the teaching access comes only from this record.

Indexes: tenant/offering/status/role; tenant/userPosition/status;
tenant/user/status/startDate; partial unique tenant/offering/role where role is
primary_instructor and status active (one active primary per offering).

## StudentAdvisingAssignmentModel fields

| Field              | Meaning                                                                       |
| ------------------ | ----------------------------------------------------------------------------- |
| tenantId           | Owning OrganizationModel                                                      |
| userPositionId     | UserPositionModel with advisingEligible = yes                                 |
| advisorUserId      | UserModel copied from the appointment                                         |
| scopeType          | enrollment / class_group / cohort                                             |
| enrollmentId       | StudentProgramEnrollmentModel when scopeType is enrollment                    |
| classGroupId       | StudentClassGroupModel when scopeType is class_group                          |
| cohortId           | CohortModel when scopeType is cohort                                          |
| programId          | ProgramModel, required for cohort scope so a cohort advisor covers one program |
| academicTermId     | Optional term limit; empty means validFrom/validUntil govern                  |
| validFrom / validUntil | Validity dates                                                            |
| role               | primary / substitute, default primary                                         |
| substituteForId    | StudentAdvisingAssignmentModel being covered                                  |
| status             | active / ended / cancelled, default active                                    |
| reason             | multilingualOptional note for substitutions and reassignments                 |
| assignedBy         | UserModel                                                                     |

Exactly one of enrollmentId, classGroupId, cohortId is set, matching scopeType
(controller check).

**Precedence (proposed):** for a student on a date, the most specific valid
assignment wins: enrollment, then class group, then cohort + program. Within a
level, an active substitute wins over the primary it covers. Two active
primaries for the same target and overlapping dates are rejected by the
service, and a partial unique index on tenant/scope target/role where status
active catches the common case. This makes routing deterministic.

**Mid-review change:** a course selection request pins the advising assignment
it was routed with (batch 6). If the advisor changes during review, the open
task stays with the pinned advisor unless an authorized person reassigns it,
which is audited on the workflow task. New requests use the new advisor.

Example from REG-001: Meron has two class_group assignments, Class A and Class
B. Hana in Class A routes to Meron. If Hana later gets an enrollment-scope
assignment to another advisor, that one wins for her new requests.

Indexes: tenant/scopeType/enrollmentId/status; tenant/scopeType/classGroupId/
status; tenant/scopeType/cohortId/programId/status; tenant/userPosition/status;
tenant/advisorUser/status (advisor's student list).

## Decisions needed before writing schemas

1. Normal-term plan through class group + offering classGroupIds (proposed),
   or a course-to-period plan added to the curriculum.
2. Class group membership through term registration (proposed), or a separate
   membership array/model.
3. Advisor precedence enrollment > class group > cohort (proposed).
4. Teaching roles list and default permissions per role.
