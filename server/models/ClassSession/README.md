# ClassSessionModel

**Purpose:** One dated class meeting of an offering, where attendance is taken.

## Example

MATH201 A on 2026-09-14 08:30, from the Monday timetable entry, taught by Dr. Hana. Attendance records point to this session.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `courseOfferingId` | CourseOfferingModel |
| `academicTermId` | AcademicTermModel |
| `timetableEntryId` | TimetableEntryModel |
| `classGroupIds[]` | StudentClassGroupModel |
| `learningSpaceId` | LearningSpaceModel |
| `teachingAssignmentId` | TeachingAssignmentModel |
| `courseTeachingPlanId` | CourseTeachingPlanModel |
| `rescheduledToId` | ClassSessionModel |
| `attendance.takenBy` | UserModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Embedded ids (no `ref`)

These ObjectId fields have no `ref`, so Mongoose `populate` does not work on them. Most hold the `_id` of an item inside another document's array (load that document and find the item by id). `CONFUSING_FIELDS.md` explains each one.

- `teachingPlanUnitId`

### Pointed to by

| Model | Field |
| --- | --- |
| ClassSessionModel | `rescheduledToId` |
| AttendanceRecordModel | `classSessionId` |
| CourseTeachingPlanModel | `units[].activities[].schedule[].classSessionId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
