# ClassSessionModel

One real class meeting on one date: "MATH201 A, 14 September 2026, 08:30". Attendance is taken for sessions.

## Who uses it and when

- **The session generator** creates them from the timetable.
- **Instructors** hold, move or cancel them, open attendance and add make-up classes.

## Example

```js
{ courseOfferingId: math201A, timetableEntryId: mondaySlot, startsAt: "2026-09-14T05:30Z", endsAt: "2026-09-14T07:00Z",
  learningSpaceId: b204, teachingAssignmentId: hanaMath201A, status: "held",
  attendance: { state: "closed", method: "manual", takenBy: hanaUser } }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `courseOfferingId` | id of [CourseOfferingModel](../CourseOffering/README.md) |  |  | The section. |
| `academicTermId` | id of [AcademicTermModel](../AcademicTerm/README.md) |  |  | The term. |
| `timetableEntryId` | id of [TimetableEntryModel](../TimetableEntry/README.md) |  |  | Weekly slot it came from. Empty for an extra class. |
| `component` | `lecture` \| `lab` \| `tutorial` \| `practical` |  |  | Kind of teaching. |
| `classGroupIds[]` | list of: id of [StudentClassGroupModel](../StudentClassGroup/README.md) |  |  | Classes attending. Empty means all classes of the offering. |
| `startsAt` | date |  |  | Start, stored in UTC. |
| `endsAt` | date |  |  | End, stored in UTC. |
| `learningSpaceId` | id of [LearningSpaceModel](../LearningSpace/README.md) |  |  | Room really used. |
| `teachingAssignmentId` | id of [TeachingAssignmentModel](../TeachingAssignment/README.md) |  |  | Who really taught, perhaps a substitute. |
| `courseTeachingPlanId` | id of [CourseTeachingPlanModel](../CourseTeachingPlan/README.md) |  |  | Teaching plan version the topic comes from. |
| `teachingPlanUnitId` | id (no `ref`) |  |  | Topic taught, an item in that plan's `units[]`. |
| `status` | `scheduled` \| `held` \| `cancelled` \| `rescheduled` |  | `scheduled` | See Lifecycle. |
| `rescheduledToId` | id of [ClassSessionModel](../ClassSession/README.md) |  |  | The session that replaces this one. |
| `cancellationReason` | Amharic + English text |  |  | Why it was cancelled. |
| `attendance` | object, see below |  |  | State of attendance taking for this session. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `attendance`

State of attendance taking for this session. The marks themselves are AttendanceRecords.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `state` | `open` \| `closed` \| `locked` |  | `closed` | `open` = can be recorded, `closed` = not open (default), `locked` = final. |
| `openedAt` | date |  |  | When it was opened. |
| `closedAt` | date |  |  | When it was closed. |
| `takenBy` | id of [UserModel](../User/README.md) |  |  | Who took it. |
| `method` | `manual` \| `code` \| `qr` |  |  | How it was taken. |

## Lifecycle

| Status | Meaning |
| --- | --- |
| `scheduled` | Planned |
| `held` | Took place |
| `cancelled` | Did not take place; see `cancellationReason` |
| `rescheduled` | Moved; the new session is in `rescheduledToId` |

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `timetableEntryId`, `startsAt` | **Unique**, only when `timetableEntryId` is set | The generator can run again without making duplicates. |
| `tenantId`, `courseOfferingId`, `startsAt` | Lookup | Sessions of a section in date order. |
| `tenantId`, `learningSpaceId`, `startsAt` | Lookup | Use of a room. |
| `tenantId`, `teachingAssignmentId`, `startsAt` | Lookup | Sessions taught by someone. |
| `tenantId`, `academicTermId`, `status`, `startsAt` | Lookup | Sessions of a term. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `courseOfferingId` | [CourseOfferingModel](../CourseOffering/README.md) |
| `academicTermId` | [AcademicTermModel](../AcademicTerm/README.md) |
| `timetableEntryId` | [TimetableEntryModel](../TimetableEntry/README.md) |
| `classGroupIds[]` | [StudentClassGroupModel](../StudentClassGroup/README.md) |
| `learningSpaceId` | [LearningSpaceModel](../LearningSpace/README.md) |
| `teachingAssignmentId` | [TeachingAssignmentModel](../TeachingAssignment/README.md) |
| `courseTeachingPlanId` | [CourseTeachingPlanModel](../CourseTeachingPlan/README.md) |
| `rescheduledToId` | [ClassSessionModel](../ClassSession/README.md) |
| `attendance.takenBy` | [UserModel](../User/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Ids without a `ref`** (`populate` does not work on these; the field tables say what each one identifies): `teachingPlanUnitId`.

**Pointed to by**

| Model | Field |
| --- | --- |
| [ClassSessionModel](../ClassSession/README.md) | `rescheduledToId` |
| [AttendanceRecordModel](../AttendanceRecord/README.md) | `classSessionId` |
| [CourseTeachingPlanModel](../CourseTeachingPlan/README.md) | `units[].activities[].schedule[].classSessionId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- When attendance closes, students without a mark should be recorded absent by the service.
- After `locked`, change marks only through `corrections` in AttendanceRecord.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 07 timetables and attendance](../designs/BATCH_07_TIMETABLES_AND_ATTENDANCE.md)
