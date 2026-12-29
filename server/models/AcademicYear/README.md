# AcademicYearModel

One academic year in one calendar of a university, such as "2026-2027, regular". Terms are created under it.

## Who uses it and when

- **The registrar** creates it before the year starts.
- **AcademicTerm** belongs to it.
- Its scope fields help screens show the right calendar to the right students.

## Example

```js
{ calendarCode: "regular_main", code: "ay2026-2027", name: { en: "Academic Year 2026-2027", am: "የትምህርት ዘመን 2026-2027" },
  startDate: "2026-09-11", endDate: "2027-09-11", regularTermCount: 2 }
```
The evening calendar of the same year is a second record with `calendarCode: "evening_main"`.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `calendarCode` | text (lowercased) |  |  | Which calendar the year belongs to, for universities that run more than one. |
| `code` | text (lowercased) |  |  | Short name of the year inside its calendar. Stored in lowercase. |
| `name` | Amharic + English text | yes |  | Name shown to users. |
| `description` | Amharic + English text |  |  | Optional notes. |
| `organizationUnitId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Limits the year to one unit, such as a campus. Empty means the whole university. |
| `studyModeIds[]` | list of: id of [StudyModeModel](../StudyMode/README.md) |  |  | Study modes using this calendar. Empty means all. |
| `academicLevelIds[]` | list of: id of [AcademicLevelModel](../AcademicLevel/README.md) |  |  | Levels using this calendar. Empty means all. |
| `startDate` | date |  |  | First day. |
| `endDate` | date |  |  | The day **after** the last day. |
| `regularTermCount` | number |  |  | How many regular terms the year has, usually 2. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Lifecycle

There is no status. Whether a year is past, current or future comes from its dates.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `calendarCode`, `code` | **Unique** | A year code is used once per calendar. |
| `tenantId`, `calendarCode`, `startDate` | Lookup | Makes it fast to find records by `calendarCode`, newest or highest `startDate` first. |
| `tenantId`, `organizationUnitId`, `startDate` | Lookup | Makes it fast to find records by `organizationUnitId`, newest or highest `startDate` first. |
| `tenantId`, `studyModeIds`, `startDate` | Lookup | Makes it fast to find records by `studyModeIds`, newest or highest `startDate` first. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `organizationUnitId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `studyModeIds[]` | [StudyModeModel](../StudyMode/README.md) |
| `academicLevelIds[]` | [AcademicLevelModel](../AcademicLevel/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [AcademicTermModel](../AcademicTerm/README.md) | `academicYearId` |
| [FeeScheduleVersionModel](../FeeScheduleVersion/README.md) | `academicYearId` |
| [HousingApplicationModel](../HousingApplication/README.md) | `academicYearId` |
| [HousingAllocationModel](../HousingAllocation/README.md) | `academicYearId` |
| [FinancialPolicyVersionModel](../FinancialPolicyVersion/README.md) | `academicYearIds[]` |
| [StudentSponsorshipModel](../StudentSponsorship/README.md) | `academicYearIds[]` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- `startDate` must be before `endDate`.
- Years of the same calendar should not overlap.
- `regularTermCount` should match the regular terms actually created.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 01 academic foundation](../designs/BATCH_01_ACADEMIC_FOUNDATION.md)
- [Batch 01 controller contracts](../designs/BATCH_01_CONTROLLER_CONTRACTS.md)
