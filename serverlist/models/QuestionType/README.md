# QuestionTypeModel

**Purpose:** The catalog of supported question formats (multiple choice, true/false, fill in the blank, essay...).

## Example

Type `multiple_choice` is used by questions through `questionTypeId`.

## Relationships

### This model points to

No links to other models apart from the standard ones below.

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| QuestionModel | `questionTypeId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
