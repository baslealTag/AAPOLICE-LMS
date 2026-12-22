# HousingRoomModel

One dormitory room with its beds. It describes the room, not who lives in it.

## Who uses it and when

- **The housing office** maintains rooms and beds.
- **HousingAllocation** gives a bed to a student.

## Example

```js
{ code: "block-12-204", campusId: mainCampus, organizationUnitId: housingOffice, buildingCode: "block-12", floor: "2", roomNumber: "204",
  roomType: "shared", genderPolicy: "female",
  beds: [ { label: "A" }, { label: "B" }, { label: "C" }, { label: "D", status: "out_of_service" } ], status: "active" }
```
This room has space for 3 students.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `code` | text (lowercased) |  |  | Short name. Stored in lowercase. |
| `campusId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Campus where it is. |
| `organizationUnitId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Office that manages it. |
| `buildingCode` | text (lowercased) |  |  | Building code. Stored in lowercase. |
| `buildingName` | Amharic + English text |  |  | Building name. |
| `floor` | text |  |  | Floor. |
| `roomNumber` | text |  |  | Room number. |
| `roomType` | `single` \| `double` \| `shared` \| `apartment` \| `other` |  | `shared` | Kind of room. Also used to find its price. |
| `genderPolicy` | `male` \| `female` \| `any` |  |  | Who may live there. |
| `academicLevelIds[]` | list of: id of [AcademicLevelModel](../AcademicLevel/README.md) |  |  | Only students of these levels. Empty means all. |
| `beds[]` | list of objects, see below |  |  | The beds. |
| `features[]` | list of: text (lowercased) |  |  | What the room has, such as `accessible`. Stored in lowercase. |
| `note` | Amharic + English text |  |  | Remark. |
| `status` | `active` \| `inactive` \| `under_maintenance` |  | `active` | `active`, `inactive` or `under_maintenance`. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `beds[]`

The beds. Each has an `_id` that allocations store.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `label` | text |  |  | Name of the bed. |
| `status` | `available` \| `out_of_service` |  | `available` | `available` = can be used, `out_of_service` = broken. |

## Lifecycle

`active` ↔ `under_maintenance`, and `inactive` when no longer used. Students already living there are not moved automatically.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `code` | **Unique** | Each room code exists once in a university. |
| `tenantId`, `campusId`, `genderPolicy`, `status` | Lookup | Rooms for female or male students on a campus. |
| `tenantId`, `buildingCode`, `floor`, `roomNumber` | Lookup | Rooms of a building in order. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `campusId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `organizationUnitId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `academicLevelIds[]` | [AcademicLevelModel](../AcademicLevel/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [HousingAllocationModel](../HousingAllocation/README.md) | `roomId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Compare `genderPolicy` with `Person.gender`. The schema does not check it.
- Do not delete a bed that was ever used; mark it `out_of_service`.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 13 housing and student services](../designs/BATCH_13_HOUSING_AND_STUDENT_SERVICES.md)
