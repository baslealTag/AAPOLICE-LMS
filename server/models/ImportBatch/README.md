# ImportBatchModel

**Purpose:** One uploaded import file (Excel) and its processing progress.

## Example

The registrar uploads `mech-courses-2026.xlsx` using template `course_import` v1 (`templateId`). 120 ImportRows point to the batch, and created courses store `importBatchId`.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `templateId` | ImportTemplateModel |
| `importedBy` | UserModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Pointed to by

Every importable model points here through `importBatchId`. Other links:

| Model | Field |
| --- | --- |
| ImportRowModel | `batchId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
