# ProgramPathwayVersionModel

**Purpose:** A dated version of the rules for moving from one program stage to the next, for example from Pre-Engineering to a specific engineering department.

## Example

Version 2 for entry program "Pre-Engineering" and decision program "Pre-Engineering" lists its routes as ProgramPathway rows (to Mechanical, Electrical, Civil).

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `entryProgramId` | ProgramModel |
| `decisionProgramId` | ProgramModel |
| `supersedesVersionId` | ProgramPathwayVersionModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| ProgramPathwayVersionModel | `supersedesVersionId` |
| ProgramPathwayModel | `versionId` |
| PathwayChoiceWindowModel | `pathwayVersionId` |
| StudentProgramEnrollmentModel | `pathwayVersionId` |
| InitialStudentRegistrationModel | `placement.pathwayVersionId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
