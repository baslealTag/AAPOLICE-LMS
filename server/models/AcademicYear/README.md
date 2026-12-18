# AcademicYearModel

**Purpose:** One academic year in one calendar of a tenant, for example "AY2025-2026" for regular students. Terms are created under it.

## Example

AASTU creates `AY2025-2026` with `calendarCode: "regular_main"`, `regularTermCount: 2`. Two AcademicTerms (`T1`, `T2`) then point to it with `academicYearId`.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `organizationUnitId` | OrganizationUnitModel |
| `studyModeIds[]` | StudyModeModel |
| `academicLevelIds[]` | AcademicLevelModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `importBatchId` (The import that created the record (only for imported records).); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| AcademicTermModel | `academicYearId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
