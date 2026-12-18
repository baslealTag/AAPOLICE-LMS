# ProgramPathwayModel

**Purpose:** One allowed route inside a pathway version: from one program to another.

## Example

In pathway version 2: `fromProgramId` → Pre-Engineering, `toProgramId` → Mechanical Engineering. A choice window offers this route as one option.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `versionId` | ProgramPathwayVersionModel |
| `fromProgramId` | ProgramModel |
| `toProgramId` | ProgramModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| PathwayChoiceWindowModel | `options[].pathwayId` |
| StudentProgramPlacementModel | `pathwayId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
