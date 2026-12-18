**Purpose Of The Model (LearningSpaceModel):** is a physical or virtual room used for teaching, labs or exams.

**Purpose Of The Model (TimetableEntryModel):** is a recurring weekly slot for an offering: day, time, room, class groups and instructors.

**Purpose Of The Model (ClassSessionModel):** is one actual dated class meeting, generated from a timetable entry or added as a make-up class.

**Purpose Of The Model (AttendanceRecordModel):** is one student's attendance in one class session, with its correction history.

# Batch 7: learning spaces, timetables, class sessions and attendance

Status: **proposed design, 2026-12-14. Not yet agreed or implemented.**
Four new models, in order: LearningSpaceModel -> TimetableEntryModel ->
ClassSessionModel -> AttendanceRecordModel. No existing schema changes.
Depends on batch 5 (offerings, teaching assignments, class groups) and batch 6
(course registrations). Catalog after batches 4-7: 68 models.

Conventions are as in [batch 4](BATCH_04_ADMISSION_AND_INITIAL_REGISTRATION.md).

## Model responsibilities

| Model                 | What it stores                                                                      |
| --------------------- | ----------------------------------------------------------------------------------- |
| LearningSpaceModel    | A physical or virtual room: classroom, lab, workshop, lecture hall                  |
| TimetableEntryModel   | A recurring weekly slot for an offering in a term (Monday 08:30-10:00, room B-204)  |
| ClassSessionModel     | One actual dated meeting, generated from an entry or added ad hoc (make-up class)   |
| AttendanceRecordModel | One student's attendance in one session, with correction history                    |

## Key decision: time zone

Batch 3 stores UTC instants with no timeZone field. A weekly timetable is
local wall-clock time, so **proposal:** TimetableEntry stores local minutes from
midnight and the tenant's time zone (Africa/Addis_Ababa for AASTU) is used to
generate ClassSession startsAt/endsAt as UTC instants. If the tenant has no
time-zone setting yet, add it to Setting/Organization configuration rather
than to every entry.

## LearningSpaceModel fields

| Field              | Meaning                                                                           |
| ------------------ | --------------------------------------------------------------------------------- |
| tenantId           | Owning OrganizationModel                                                          |
| code               | Trimmed lowercase, unique per tenant, such as main-b-204                          |
| name               | multilingualRequired                                                              |
| campusId           | OrganizationUnitModel campus                                                      |
| organizationUnitId | Owning unit (for labs that belong to a department)                                |
| building / floor / roomNumber | multilingualOptional / String / String                                 |
| spaceType          | lecture_hall / classroom / laboratory / workshop / studio / exam_hall / virtual / other |
| capacity / examCapacity | Normal seats and spaced exam seats                                           |
| features           | Trimmed lowercase String[], default [] (projector, computers, accessible)         |
| virtualMeetingUrl  | For virtual spaces only                                                           |
| bookable           | yes / no, default yes                                                             |
| status             | active / inactive / under_maintenance, default active                             |

Indexes: unique tenant/code; tenant/campus/spaceType/status; tenant/organizationUnit.

## TimetableEntryModel fields

| Field                  | Meaning                                                                    |
| ---------------------- | -------------------------------------------------------------------------- |
| tenantId               | Owning OrganizationModel                                                   |
| academicTermId         | AcademicTermModel                                                          |
| courseOfferingId       | CourseOfferingModel                                                        |
| component              | lecture / lab / tutorial / practical                                       |
| classGroupIds          | Subset of the offering's groups, default [] (all)                          |
| teachingAssignmentIds  | TeachingAssignmentModel[] who normally teach the slot                      |
| learningSpaceId        | LearningSpaceModel                                                         |
| dayOfWeek              | Number 1 (Monday) to 7                                                     |
| startMinute / endMinute| Local minutes from midnight; 510 = 08:30                                   |
| weekInterval           | Number, default 1 (every week); 2 for alternate weeks                      |
| validFrom / validUntil | Dates the pattern applies (default the term)                               |
| excludedDates          | Date[], default [] (holidays, from term events where possible)            |
| version / previousEntryId | A published change creates a new entry; past sessions keep the old one  |
| status                 | draft / published / cancelled, default draft                               |
| publishedAt            | Date                                                                       |

Clash checks are service work at publication: the same space, the same teaching
assignment's user, or the same class group cannot have overlapping published
entries. Indexes support those checks: tenant/term/space/day/startMinute;
tenant/term/teachingAssignmentIds/day; tenant/term/classGroupIds/day;
tenant/offering/status.

## ClassSessionModel fields

| Field                  | Meaning                                                                       |
| ---------------------- | ----------------------------------------------------------------------------- |
| tenantId               | Owning OrganizationModel                                                      |
| courseOfferingId / academicTermId | Offering and term                                                  |
| timetableEntryId       | Entry that generated it; empty for ad hoc sessions                            |
| component / classGroupIds | Copied from the entry or set for ad hoc sessions                          |
| startsAt / endsAt      | UTC instants                                                                  |
| learningSpaceId        | Actual room                                                                   |
| teachingAssignmentId   | Who actually taught (a substitute's assignment when covered)                  |
| teachingPlanUnitId     | Optional embedded unit \_id in CourseTeachingPlan (batch 8A), the topic taught |
| status                 | scheduled / held / cancelled / rescheduled, default scheduled                 |
| rescheduledToId        | Replacement ClassSessionModel                                                 |
| cancellationReason     | multilingualOptional                                                          |
| attendance             | Singleton (no \_id): state open / closed / locked, default closed; openedAt, closedAt, takenBy (UserModel), method manual / code / qr |

Sessions are generated from published entries by a job that is safe to rerun:
a partial unique index tenant/timetableEntryId/startsAt prevents duplicates.
Other indexes: tenant/offering/startsAt; tenant/space/startsAt;
tenant/teachingAssignment/startsAt; tenant/term/status/startsAt.

## AttendanceRecordModel fields

| Field                       | Meaning                                                                 |
| --------------------------- | ----------------------------------------------------------------------- |
| tenantId                    | Owning OrganizationModel                                                |
| classSessionId              | ClassSessionModel                                                       |
| studentCourseRegistrationId | StudentCourseRegistrationModel (proves the student was enrolled)        |
| studentId / courseOfferingId| Copied for indexing                                                     |
| status                      | present / late / absent / excused                                       |
| minutesLate                 | Number when late                                                        |
| excuse                      | Singleton (no \_id): reason (multilingualOptional), evidencePaths, approvedBy, approvedAt |
| method                      | manual / code / qr / import                                             |
| recordedBy / recordedAt     | UserModel (instructor, or the student for self check-in) and time      |
| corrections                 | Embedded, default []: previousStatus, newStatus, changedBy, changedAt, reason |

One record per student per session: unique tenant/classSession/
studentCourseRegistration. Students not marked when attendance closes are
recorded absent by the closing service. Changes after locking go through
corrections, never silent overwrites. Other indexes: tenant/student/offering/
status (a student's attendance rate); tenant/offering/classSession.

## Out of scope

Exam timetables and invigilation, room booking for events, and attendance
thresholds for exam eligibility. AcademicPolicyVersionModel has no attendance
rule yet; a minimum-attendance rule would be a policy enhancement agreed
separately.

## Decisions needed before writing schemas

1. Time zone held at tenant level (proposed).
2. Can students self check-in with a code/QR, or only instructors mark?
3. Who approves an excuse: instructor (proposed) or a student-affairs office?
