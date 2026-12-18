# RegistrationCampaignModel

**Purpose:** A registration event for a term or intake, with its windows (application, registration, course selection, add/drop), audience and review routing.

## Example

Campaign "2026 T1 registration" for `academicTermId` → AY2025-2026-T1 has windows `term_registration` (Sep 1–10) and `add_drop` (Sep 11–20). Term registrations store `campaignId` and the window id.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `organizationUnitId` | OrganizationUnitModel |
| `academicTermId` | AcademicTermModel |
| `cohortIds[]` | CohortModel |
| `programIds[]` | ProgramModel |
| `academicLevelIds[]` | AcademicLevelModel |
| `studyModeIds[]` | StudyModeModel |
| `campusIds[]` | OrganizationUnitModel |
| `targetEnrollmentId` | StudentProgramEnrollmentModel |
| `windows[].formDefinitionId` | FormDefinitionModel |
| `windows[].reviewAssignment.workflowDefinitionId` | WorkflowDefinitionModel |
| `windows[].reviewAssignment.groups[].workflowDefinitionId` | WorkflowDefinitionModel |
| `windows[].reviewAssignment.groups[].stepAssignments[].approverOrgUnitIds[]` | OrganizationUnitModel |
| `approvalWorkflowDefinitionId` | WorkflowDefinitionModel |
| `approvalWorkflowInstanceId` | WorkflowInstanceModel |
| `previousVersionId` | RegistrationCampaignModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `importBatchId` (The import that created the record (only for imported records).); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| RegistrationCampaignModel | `previousVersionId` |
| WorkflowInstanceModel | `reviewContext.campaignId` |
| AdmissionApplicationModel | `campaignId` |
| InitialStudentRegistrationModel | `campaignId` |
| RegistrationExceptionRequestModel | `campaignId` |
| StudentTermRegistrationModel | `campaignId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
