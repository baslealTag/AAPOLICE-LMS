# WorkflowDefinitionModel

**Purpose:** One version of an approval process: the ordered steps and which unit approves each step.

## Example

`add_drop_approval` v1: step 1 → Department, step 2 → Registrar. Campaign windows and policies refer to it.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `organizationUnitId` | OrganizationUnitModel |
| `steps[].orgunitId` | OrganizationUnitModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| PathwayChoiceWindowModel | `approvalWorkflowDefinitionId` |
| PathwayChoiceWindowModel | `choiceWorkflowDefinitionId` |
| AcademicPolicyVersionModel | `creditLoadRules.underloadWorkflowDefinitionId` |
| AcademicPolicyVersionModel | `creditLoadRules.overloadWorkflowDefinitionId` |
| RegistrationCampaignModel | `windows[].reviewAssignment.workflowDefinitionId` |
| RegistrationCampaignModel | `windows[].reviewAssignment.groups[].workflowDefinitionId` |
| RegistrationCampaignModel | `approvalWorkflowDefinitionId` |
| WorkflowInstanceModel | `definitionId` |
| AdmissionApplicationModel | `workflowDefinitionId` |
| InitialStudentRegistrationModel | `workflowDefinitionId` |
| RegistrationExceptionRequestModel | `workflowDefinitionId` |
| StudentTermRegistrationModel | `workflowDefinitionId` |
| CourseSelectionRequestModel | `workflowDefinitionId` |
| AssessmentSchemeVersionModel | `workflowDefinitionId` |
| AssessmentVersionModel | `workflowDefinitionId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
