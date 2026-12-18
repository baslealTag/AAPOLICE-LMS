# LearningSpaceModel

**Purpose:** A room, lab or virtual space where classes or exams happen.

## Example

Room "B-201" on Main campus has capacity 60. Timetable entries and class sessions point to it with `learningSpaceId`.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `campusId` | OrganizationUnitModel |
| `organizationUnitId` | OrganizationUnitModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `importBatchId` (The import that created the record (only for imported records).); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| TimetableEntryModel | `learningSpaceId` |
| ClassSessionModel | `learningSpaceId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
