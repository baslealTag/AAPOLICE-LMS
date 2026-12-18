# ImportTargetModel

**Purpose:** Describes what can be imported (for example courses or students) and which fields exist.

## Example

Target `course` v1 lists fields `course_code`, `course_title_en`, ... A template maps Excel columns to these fields.

## Relationships

### This model points to

No links to other models apart from the standard ones below.

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| ImportTemplateModel | `targetId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
