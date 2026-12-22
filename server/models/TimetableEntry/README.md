# TimetableEntryModel

A repeating weekly slot of a course section: "Monday 08:30 to 10:00, Room B-204". The real, dated classes made from it are ClassSessions.

## Who uses it and when

- **Timetable staff** plan and publish entries.
- **The session generator** makes ClassSessions from published entries.
- **Students and instructors** see their weekly timetable.

## Example

```js
{ courseOfferingId: math201A, academicTermId: s1_2026, component: "lecture", dayOfWeek: 1, startMinute: 510, endMinute: 600,
  learningSpaceId: b204, teachingAssignmentIds: [hanaMath201A], weekInterval: 1, status: "published" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `academicTermId` | id of [AcademicTermModel](../AcademicTerm/README.md) |  |  | The term. |
| `courseOfferingId` | id of [CourseOfferingModel](../CourseOffering/README.md) |  |  | The section. |
| `component` | `lecture` \| `lab` \| `tutorial` \| `practical` |  |  | Kind of teaching. |
| `classGroupIds[]` | list of: id of [StudentClassGroupModel](../StudentClassGroup/README.md) |  |  | Classes attending. Empty means all classes of the offering. |
| `teachingAssignmentIds[]` | list of: id of [TeachingAssignmentModel](../TeachingAssignment/README.md) |  |  | Who normally teaches the slot. |
| `learningSpaceId` | id of [LearningSpaceModel](../LearningSpace/README.md) |  |  | The room. |
| `dayOfWeek` | number (min 1, max 7) |  |  | 1 = Monday to 7 = Sunday. |
| `startMinute` | number (min 0, max 1440) |  |  | Start, in minutes after midnight, local time. 510 = 08:30. |
| `endMinute` | number (min 0, max 1440) |  |  | End, in minutes after midnight, local time. 600 = 10:00. |
| `weekInterval` | number |  | `1` | 1 = every week, 2 = every second week. |
| `validFrom` | date |  |  | First date it applies. |
| `validUntil` | date |  |  | Last date it applies. |
| `excludedDates[]` | list of: date |  | now | Dates without class, such as holidays. |
| `version` | number |  | `1` | Goes up when a published slot is changed. |
| `previousEntryId` | id of [TimetableEntryModel](../TimetableEntry/README.md) |  |  | The entry this one replaces. |
| `status` | `draft` \| `published` \| `cancelled` |  | `draft` | `draft`, `published` or `cancelled`. |
| `publishedAt` | date |  |  | When it was published. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Lifecycle

`draft` → `published` → `cancelled`. To change a published slot, create a new entry with `previousEntryId` and cancel the old one. Past sessions keep pointing to the old entry.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `academicTermId`, `learningSpaceId`, `dayOfWeek`, `startMinute` | Lookup | Is this room free? |
| `tenantId`, `academicTermId`, `teachingAssignmentIds`, `dayOfWeek` | Lookup | Is this instructor free? |
| `tenantId`, `academicTermId`, `classGroupIds`, `dayOfWeek` | Lookup | Is this class free? |
| `tenantId`, `courseOfferingId`, `status` | Lookup | Weekly slots of a section. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `academicTermId` | [AcademicTermModel](../AcademicTerm/README.md) |
| `courseOfferingId` | [CourseOfferingModel](../CourseOffering/README.md) |
| `classGroupIds[]` | [StudentClassGroupModel](../StudentClassGroup/README.md) |
| `teachingAssignmentIds[]` | [TeachingAssignmentModel](../TeachingAssignment/README.md) |
| `learningSpaceId` | [LearningSpaceModel](../LearningSpace/README.md) |
| `previousEntryId` | [TimetableEntryModel](../TimetableEntry/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [TimetableEntryModel](../TimetableEntry/README.md) | `previousEntryId` |
| [ClassSessionModel](../ClassSession/README.md) | `timetableEntryId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- `startMinute` must be before `endMinute`.
- Room, instructor and class clashes are **not** stopped by any index. Check them when publishing.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 07 timetables and attendance](../designs/BATCH_07_TIMETABLES_AND_ATTENDANCE.md)
