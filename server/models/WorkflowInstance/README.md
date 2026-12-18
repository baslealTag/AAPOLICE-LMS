# WorkflowInstanceModel

**Purpose:** One running approval for one record, following a workflow definition.

## Example

Abebe's add/drop request starts an instance of `add_drop_approval` v1 with `subjectType: "CourseSelectionRequest"`; it has one WorkflowTask per step.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `definitionId` | WorkflowDefinitionModel |
| `requestedBy` | UserModel |
| `organizationUnitId` | OrganizationUnitModel |
| `formSubmissionId` | FormSubmissionModel |
| `reviewContext.campaignId` | RegistrationCampaignModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Embedded ids (no `ref`)

These ObjectId fields have no `ref`, so Mongoose `populate` does not work on them. Most hold the `_id` of an item inside another document's array (load that document and find the item by id). `CONFUSING_FIELDS.md` explains each one.

- `reviewContext.campaignWindowId`
- `reviewContext.reviewGroupId`

### Pointed to by

| Model | Field |
| --- | --- |
| PathwayChoiceWindowModel | `approvalWorkflowInstanceId` |
| StudentProgramPlacementModel | `workflowInstanceId` |
| StudentPathwayChoiceModel | `workflowInstanceId` |
| CMSContentModel | `workflowInstanceId` |
| RegistrationCampaignModel | `approvalWorkflowInstanceId` |
| WorkflowTaskModel | `instanceId` |
| AdmissionApplicationModel | `workflowInstanceId` |
| InitialStudentRegistrationModel | `workflowInstanceId` |
| RegistrationExceptionRequestModel | `workflowInstanceId` |
| StudentTermRegistrationModel | `creditLimit.exceptionWorkflowInstanceId` |
| StudentTermRegistrationModel | `workflowInstanceId` |
| CourseSelectionRequestModel | `workflowInstanceId` |
| CourseTeachingPlanModel | `approvalWorkflowInstanceId` |
| AssessmentSchemeVersionModel | `workflowInstanceId` |
| AssessmentVersionModel | `workflowInstanceId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
