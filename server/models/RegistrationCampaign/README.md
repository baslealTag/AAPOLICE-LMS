# RegistrationCampaignModel

A registration event for new or continuing students: who it is for, which windows open when, and which staff review the requests. Example: "Semester 1, 2026: registration and add/drop".

## Who uses it and when

- **The registrar** prepares it and gets it approved.
- **Students and applicants** can act only while a matching window is open.
- **Admission, initial registration, term registration and course selection** store the campaign and window they used.
- **The routing service** sends each request to a reviewing team or an advisor.

## Example

```js
{ code: "s1_2026_registration", version: 1, purpose: "periodic", academicTermId: s1_2026, academicLevelIds: [undergraduate],
  windows: [
    { purpose: "term_registration", name: { en: "Registration", am: "ምዝገባ" }, opensAt: "2026-09-11T05:00Z", closesAt: "2026-09-15T21:00Z",
      reviewAssignment: { mode: "assigned_advisor", workflowDefinitionId: advisorThenRegistrar } },
    { purpose: "add_drop", name: { en: "Add/drop", am: "ማስተካከያ" }, opensAt: "2026-09-20T05:00Z", closesAt: "2026-09-25T21:00Z" } ],
  status: "published" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `code` | text (lowercased) |  |  | Name of the campaign. All its versions share it. |
| `version` | number |  | `1` | Version number, starting at 1. |
| `name` | Amharic + English text | yes |  | Title shown to users. |
| `description` | Amharic + English text |  |  | Optional instructions. |
| `purpose` | `initial` \| `periodic` |  |  | `initial` for new students, `periodic` for continuing students each term. |
| `organizationUnitId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Unit running it. |
| `academicTermId` | id of [AcademicTermModel](../AcademicTerm/README.md) |  |  | The term. Needed for `periodic` campaigns. |
| `cohortIds[]` | list of: id of [CohortModel](../Cohort/README.md) |  |  | Intakes it is for. Empty means all. |
| `programIds[]` | list of: id of [ProgramModel](../Program/README.md) |  |  | Programs it is for. Empty means all. |
| `academicLevelIds[]` | list of: id of [AcademicLevelModel](../AcademicLevel/README.md) |  |  | Levels it is for. Empty means all. |
| `studyModeIds[]` | list of: id of [StudyModeModel](../StudyMode/README.md) |  |  | Study modes it is for. Empty means all. |
| `campusIds[]` | list of: id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Campuses it is for. Empty means all. |
| `targetEnrollmentId` | id of [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |  |  | Limits a periodic campaign to one student's enrollment. |
| `windows[]` | list of objects, see below |  |  | The time periods inside the campaign. |
| `approvalWorkflowDefinitionId` | id of [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |  |  | Approval route for **publishing the campaign**. |
| `approvalWorkflowInstanceId` | id of [WorkflowInstanceModel](../WorkflowInstance/README.md) |  |  | The running approval for publishing. |
| `previousVersionId` | id of [RegistrationCampaignModel](../RegistrationCampaign/README.md) |  |  | The version it replaces. |
| `status` | `draft` \| `pending_approval` \| `published` \| `closed` \| `cancelled` \| `rejected` |  | `draft` | See Lifecycle. |
| `publishedAt` | date |  |  | When it was published. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `windows[]`

The time periods inside the campaign. Each has an `_id`, stored elsewhere as `campaignWindowId`.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `purpose` | `application` \| `initial_registration` \| `term_registration` \| `course_selection` \| `add_drop` |  |  | What can be done in it. |
| `name` | Amharic + English text | yes |  | Title. |
| `description` | Amharic + English text |  |  | Instructions. |
| `opensAt` | date |  |  | Opening moment, included. |
| `closesAt` | date |  |  | Closing moment, **not** included. |
| `formDefinitionId` | id of [FormDefinitionModel](../FormDefinition/README.md) |  |  | Extra form to fill in, if any. |
| `reviewAssignment` | object, see below |  |  | Who reviews requests made in this window. |

### `windows[].reviewAssignment`

Who reviews requests made in this window.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `mode` | `balanced_groups` \| `direct` \| `assigned_advisor` |  | `direct` | `direct` = one route for all, `balanced_groups` = share between teams in turn, `assigned_advisor` = the student's own advisor. |
| `workflowDefinitionId` | id of [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |  |  | Approval route for `direct` and `assigned_advisor`. |
| `nextSequenceNumber` | number |  | `0` | Counter for taking turns between teams. Written only by the system. |
| `groups[]` | list of objects, see below |  |  | Reviewing teams, used by `balanced_groups`. |

### `windows[].reviewAssignment.groups[]`

Reviewing teams, used by `balanced_groups`. Each has an `_id`, stored as `reviewGroupId`.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `name` | Amharic + English text | yes |  | Team name. |
| `description` | Amharic + English text |  |  | Optional notes. |
| `workflowDefinitionId` | id of [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |  |  | Approval route for this team. |
| `acceptNewAssignments` | `yes` \| `no` |  | `yes` | `no` pauses new requests; the team keeps what it has. |
| `stepAssignments[]` | list of objects, see below |  |  | Which offices act for this team at each approval step. |

### `windows[].reviewAssignment.groups[].stepAssignments[]`

Which offices act for this team at each approval step.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `step` | number |  |  | Step number in the team's workflow. |
| `approverOrgUnitIds[]` | list of: id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Offices whose staff may decide. |

## Lifecycle

| Status | Meaning |
| --- | --- |
| `draft` | Being prepared |
| `pending_approval` | Waiting for approval to publish |
| `published` | Its windows work, each within its own dates |
| `closed` | Finished |
| `cancelled` | Called off |
| `rejected` | Publication refused |

After publishing, do not edit windows, audience or routes. Make a new version. Pausing a team and moving the counter are the only allowed changes.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `code`, `version` | **Unique** | A version number is used once per campaign. |
| `tenantId`, `code`, `status`, `version` | Lookup | Makes it fast to find records by `code`, `status`, newest or highest `version` first. |
| `tenantId`, `academicTermId`, `purpose`, `status` | Lookup | Campaigns of a term. |
| `tenantId`, `organizationUnitId`, `status` | Lookup | Makes it fast to find records by `organizationUnitId`, `status`. |
| `tenantId`, `cohortIds`, `status` | Lookup | Makes it fast to find records by `cohortIds`, `status`. |
| `tenantId`, `programIds`, `status` | Lookup | Makes it fast to find records by `programIds`, `status`. |
| `tenantId`, `academicLevelIds`, `status` | Lookup | Makes it fast to find records by `academicLevelIds`, `status`. |
| `tenantId`, `studyModeIds`, `status` | Lookup | Makes it fast to find records by `studyModeIds`, `status`. |
| `tenantId`, `campusIds`, `status` | Lookup | Makes it fast to find records by `campusIds`, `status`. |
| `tenantId`, `targetEnrollmentId`, `status` | Lookup | Special campaigns for one student. |
| `tenantId`, `approvalWorkflowInstanceId` | **Unique**, only when `approvalWorkflowInstanceId` is set | One approval belongs to one campaign. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `organizationUnitId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `academicTermId` | [AcademicTermModel](../AcademicTerm/README.md) |
| `cohortIds[]` | [CohortModel](../Cohort/README.md) |
| `programIds[]` | [ProgramModel](../Program/README.md) |
| `academicLevelIds[]` | [AcademicLevelModel](../AcademicLevel/README.md) |
| `studyModeIds[]` | [StudyModeModel](../StudyMode/README.md) |
| `campusIds[]` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `targetEnrollmentId` | [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |
| `windows[].formDefinitionId` | [FormDefinitionModel](../FormDefinition/README.md) |
| `windows[].reviewAssignment.workflowDefinitionId` | [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |
| `windows[].reviewAssignment.groups[].workflowDefinitionId` | [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |
| `windows[].reviewAssignment.groups[].stepAssignments[].approverOrgUnitIds[]` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `approvalWorkflowDefinitionId` | [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |
| `approvalWorkflowInstanceId` | [WorkflowInstanceModel](../WorkflowInstance/README.md) |
| `previousVersionId` | [RegistrationCampaignModel](../RegistrationCampaign/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [RegistrationCampaignModel](../RegistrationCampaign/README.md) | `previousVersionId` |
| [WorkflowInstanceModel](../WorkflowInstance/README.md) | `reviewContext.campaignId` |
| [AdmissionApplicationModel](../AdmissionApplication/README.md) | `campaignId` |
| [InitialStudentRegistrationModel](../InitialStudentRegistration/README.md) | `campaignId` |
| [RegistrationExceptionRequestModel](../RegistrationExceptionRequest/README.md) | `campaignId` |
| [StudentTermRegistrationModel](../StudentTermRegistration/README.md) | `campaignId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- `initial` campaigns use `application` and `initial_registration` windows. `periodic` ones use `term_registration`, `course_selection` and `add_drop`.
- A student must match **every** non-empty list.
- Check the time on the server.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 03 controller contracts](../designs/BATCH_03_CONTROLLER_CONTRACTS.md)
- [Batch 03 registration campaigns](../designs/BATCH_03_REGISTRATION_CAMPAIGNS.md)
