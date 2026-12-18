# ImportTemplateModel

**Purpose:** Maps the columns of one Excel layout to the fields of an import target.

## Example

Template `legacy_courses` v1 (`targetId` → `course`) maps column "Course Code" → `course_code`. Each ImportBatch picks a template.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `targetId` | ImportTargetModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| ImportBatchModel | `templateId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
