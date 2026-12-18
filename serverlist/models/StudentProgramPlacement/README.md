# StudentProgramPlacementModel

**Purpose:** The stage of an enrollment the student is in now, for example first in Pre-Engineering, then placed into Mechanical Engineering.

## Example

After department selection, a new placement for Abebe's enrollment has `pathwayId` → Pre-Eng→Mechanical and `curriculumVersionId` → mech 2026; the old placement becomes `progressed`.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `enrollmentId` | StudentProgramEnrollmentModel |
| `curriculumVersionId` | CurriculumVersionModel |
| `academicPolicyVersionId` | AcademicPolicyVersionModel |
| `previousPlacementId` | StudentProgramPlacementModel |
| `pathwayId` | ProgramPathwayModel |
| `workflowInstanceId` | WorkflowInstanceModel |
| `studentChoiceId` | StudentPathwayChoiceModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `importBatchId` (The import that created the record (only for imported records).); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| StudentProgramPlacementModel | `previousPlacementId` |
| StudentPathwayChoiceModel | `currentPlacementId` |
| ImportRowModel | `result.programPlacementId` |
| InitialStudentRegistrationModel | `result.placementId` |
| StudentTermRegistrationModel | `placementId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
