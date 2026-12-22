# LearningSpaceModel

A place where teaching or exams happen: a classroom, lab, lecture hall or online room.

## Who uses it and when

- **Facilities or department staff** maintain the list.
- **Timetable and class sessions** choose rooms from it.

## Example

```js
{ code: "main-b-204", name: { en: "Room B-204", am: "ክፍል B-204" }, campusId: mainCampus, spaceType: "classroom",
  capacity: 60, examCapacity: 30, features: ["projector"], bookable: "yes", status: "active" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `code` | text (lowercased) |  |  | Short name. Stored in lowercase. |
| `name` | Amharic + English text | yes |  | Name shown to people. |
| `campusId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Campus where it is. |
| `organizationUnitId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Unit that **owns** it, such as a department with its own lab. |
| `building` | Amharic + English text |  |  | Building name. |
| `floor` | text |  |  | Floor. |
| `roomNumber` | text |  |  | Room number. |
| `spaceType` | `lecture_hall` \| `classroom` \| `laboratory` \| `workshop` \| `studio` \| `exam_hall` \| `virtual` \| `other` |  |  | Kind of space. |
| `capacity` | number |  |  | Seats for teaching. |
| `examCapacity` | number |  |  | Seats in an exam, when students sit apart. |
| `features[]` | list of: text (lowercased) |  |  | Equipment, such as `projector` or `computers`. Stored in lowercase. |
| `virtualMeetingUrl` | text |  |  | Meeting link, for online spaces. |
| `bookable` | `yes` \| `no` |  | `yes` | Whether it may be used in the timetable. |
| `status` | `active` \| `inactive` \| `under_maintenance` |  | `active` | `active`, `inactive`, or `under_maintenance`. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Lifecycle

`active` ↔ `under_maintenance`, and `inactive` when no longer used. Classes already planned there are not moved automatically.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `code` | **Unique** | Each room code exists once in a university. |
| `tenantId`, `campusId`, `spaceType`, `status` | Lookup | Rooms of a kind on a campus. |
| `tenantId`, `organizationUnitId` | Lookup | Rooms owned by a unit. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `campusId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `organizationUnitId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [TimetableEntryModel](../TimetableEntry/README.md) | `learningSpaceId` |
| [ClassSessionModel](../ClassSession/README.md) | `learningSpaceId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Clashes and seat numbers are checked by the timetable service.
- `virtualMeetingUrl` belongs only to `virtual` spaces.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 07 timetables and attendance](../designs/BATCH_07_TIMETABLES_AND_ATTENDANCE.md)
