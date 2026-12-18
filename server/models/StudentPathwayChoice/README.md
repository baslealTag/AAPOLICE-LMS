# StudentPathwayChoiceModel

**Purpose:** One student's ranked program preferences in a pathway choice window, and the final decision.

## Example

Abebe ranks Mechanical 1st, Electrical 2nd in window "2026 department selection" (`windowId`). After approval, `selectedOptionId` is Mechanical and a new placement is created.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `windowId` | PathwayChoiceWindowModel |
| `enrollmentId` | StudentProgramEnrollmentModel |
| `currentPlacementId` | StudentProgramPlacementModel |
| `workflowInstanceId` | WorkflowInstanceModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Embedded ids (no `ref`)

These ObjectId fields have no `ref`, so Mongoose `populate` does not work on them. Most hold the `_id` of an item inside another document's array (load that document and find the item by id). `CONFUSING_FIELDS.md` explains each one.

- `rankedPreferences[].optionId`
- `selectedOptionId`

### Pointed to by

| Model | Field |
| --- | --- |
| StudentProgramPlacementModel | `studentChoiceId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
