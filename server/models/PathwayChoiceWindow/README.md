# PathwayChoiceWindowModel

**Purpose:** A period when students choose their next program (department) and rank the options.

## Example

Window "2026 department selection" targets the 2025 cohort, uses pathway version 2, and offers Mechanical (capacity 120) and Electrical (capacity 90). Each student's StudentPathwayChoice points to it.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `organizationUnitId` | OrganizationUnitModel |
| `entryProgramId` | ProgramModel |
| `decisionProgramId` | ProgramModel |
| `pathwayVersionId` | ProgramPathwayVersionModel |
| `formDefinitionId` | FormDefinitionModel |
| `approvalWorkflowDefinitionId` | WorkflowDefinitionModel |
| `choiceWorkflowDefinitionId` | WorkflowDefinitionModel |
| `cohortIds[]` | CohortModel |
| `excludedEnrollments[].enrollmentId` | StudentProgramEnrollmentModel |
| `targetEnrollmentId` | StudentProgramEnrollmentModel |
| `options[].pathwayId` | ProgramPathwayModel |
| `options[].programId` | ProgramModel |
| `approvalWorkflowInstanceId` | WorkflowInstanceModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| StudentPathwayChoiceModel | `windowId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
