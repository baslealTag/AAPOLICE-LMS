# QuestionBankModel

**Purpose:** A collection of reusable questions owned by a department.

## Example

"MATH201 question bank" owned by the Mathematics department; questions point to it with `questionBankId`.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `ownerUnitId` | OrganizationUnitModel |
| `courseIds[]` | CourseModel |
| `access[].userPositionId` | UserPositionModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| QuestionModel | `bankId` |
| AssessmentVersionModel | `items[].pool.bankId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
