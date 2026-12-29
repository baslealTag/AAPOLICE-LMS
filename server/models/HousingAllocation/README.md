# HousingAllocationModel

One bed given to one student for one period, from reservation to check-out.

## Who uses it and when

- **The housing office** reserves a bed and records check-in and check-out.
- **Billing** charges for it.

## Example

```js
{ housingApplicationId: saraApplication, studentId: saraStudent, roomId: block12_204, bedId: bedB, academicYearId: y2026,
  startsAt: "2026-10-01", endsAt: "2027-07-05", checkIn: { at: "2026-10-01T08:00Z", keyNumber: "204-B" },
  status: "checked_in", current: "yes" }
```
In January Sara moves to room 310. This record ends with `endReason: "room_change"`, and a new one starts with `previousAllocationId`.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `housingApplicationId` | id of [HousingApplicationModel](../HousingApplication/README.md) |  |  | The application it answers. |
| `studentId` | id of [StudentModel](../Student/README.md) |  |  | The student. |
| `roomId` | id of [HousingRoomModel](../HousingRoom/README.md) |  |  | The room. |
| `bedId` | id (no `ref`) |  |  | The bed, an item in the room's `beds[]`. |
| `academicYearId` | id of [AcademicYearModel](../AcademicYear/README.md) |  |  | The year. |
| `academicTermId` | id of [AcademicTermModel](../AcademicTerm/README.md) |  |  | One term only. Empty (`null`) means the whole year. |
| `startsAt` | date |  |  | Planned first day. |
| `endsAt` | date |  |  | Planned end. This day is no longer included. |
| `allocatedAt` | date |  |  | When the bed was given. |
| `allocatedBy` | id of [UserModel](../User/README.md) |  |  | Who gave it. |
| `checkInDeadlineAt` | date |  |  | After this, an unused reservation may go to someone else. |
| `checkIn` | object, see below |  |  | Moving in. |
| `checkOut` | object, see below |  |  | Moving out. |
| `previousAllocationId` | id of [HousingAllocationModel](../HousingAllocation/README.md) |  |  | After a room change: the allocation before. |
| `endedAt` | date |  |  | When the bed was given up. |
| `endedBy` | id of [UserModel](../User/README.md) |  |  | Who recorded it. |
| `endReason` | `period_ended` \| `room_change` \| `left_housing` \| `withdrawn_from_study` \| `graduated` \| `removed` \| `not_checked_in` \| `other` |  |  | Why it ended. |
| `endNote` | Amharic + English text |  |  | Remark. |
| `status` | `reserved` \| `checked_in` \| `ended` \| `cancelled` |  | `reserved` | See Lifecycle. |
| `current` | `yes` \| `no` |  | `yes` | `yes` while this record holds the bed. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `checkIn`

Moving in.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `at` | date |  |  | When. |
| `recordedBy` | id of [UserModel](../User/README.md) |  |  | Staff member. |
| `keyNumber` | text |  |  | Key handed out. |
| `conditionNote` | Amharic + English text |  |  | State of the room. |
| `photoPaths[]` | list of: text |  |  | Paths of photos. |

### `checkOut`

Moving out.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `at` | date |  |  | When. |
| `recordedBy` | id of [UserModel](../User/README.md) |  |  | Staff member. |
| `keyReturned` | `yes` \| `no` |  |  | Whether the key came back. |
| `damageFound` | `yes` \| `no` |  |  | Whether something is damaged. |
| `conditionNote` | Amharic + English text |  |  | State of the room. |
| `photoPaths[]` | list of: text |  |  | Paths of photos. |

## Lifecycle

| Status | Meaning | `current` |
| --- | --- | --- |
| `reserved` | Bed kept for the student | `yes` |
| `checked_in` | Living there | `yes` |
| `ended` | Moved out | `no` |
| `cancelled` | Never moved in | `no` |

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `bedId`, `academicYearId`, `academicTermId` | **Unique**, only when `current` is `yes` and `bedId` is set | One student per bed and period. |
| `tenantId`, `studentId`, `academicYearId`, `academicTermId` | **Unique**, only when `current` is `yes` and `studentId` is set | One bed per student and period. |
| `tenantId`, `roomId`, `current` | Lookup | Who lives in a room now. |
| `tenantId`, `housingApplicationId` | Lookup | Allocations of an application. |
| `tenantId`, `status`, `checkInDeadlineAt` | Lookup | Reservations nobody used. |
| `tenantId`, `status`, `endsAt` | Lookup | Stays that are ending. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `housingApplicationId` | [HousingApplicationModel](../HousingApplication/README.md) |
| `studentId` | [StudentModel](../Student/README.md) |
| `roomId` | [HousingRoomModel](../HousingRoom/README.md) |
| `academicYearId` | [AcademicYearModel](../AcademicYear/README.md) |
| `academicTermId` | [AcademicTermModel](../AcademicTerm/README.md) |
| `allocatedBy` | [UserModel](../User/README.md) |
| `checkIn.recordedBy` | [UserModel](../User/README.md) |
| `checkOut.recordedBy` | [UserModel](../User/README.md) |
| `previousAllocationId` | [HousingAllocationModel](../HousingAllocation/README.md) |
| `endedBy` | [UserModel](../User/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Ids without a `ref`** (`populate` does not work on these; the field tables say what each one identifies): `bedId`.

**Pointed to by**

| Model | Field |
| --- | --- |
| [HousingAllocationModel](../HousingAllocation/README.md) | `previousAllocationId` |
| [StudentServiceCostModel](../StudentServiceCost/README.md) | `source.subjectId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Before saving, look for overlapping dates on the same bed. The index sees "whole year" and "semester 1" as different.
- Change rooms in one transaction: end the old record first, then create the new one.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 13 housing and student services](../designs/BATCH_13_HOUSING_AND_STUDENT_SERVICES.md)
