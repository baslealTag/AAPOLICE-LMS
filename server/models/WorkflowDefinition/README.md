# WorkflowDefinitionModel

One version of an approval route: which offices must approve, in which order, and when they must attach a document. It is a reusable template. Each real request that follows it is a WorkflowInstance.

## Who uses it and when

- **Tenant admin** writes the route and publishes it.
- **Campaigns, choice windows and policies** point to the exact version they want.
- **The workflow service** copies its steps into WorkflowTasks when a request starts.

## Example

```js
{ code: "add_drop_approval", version: 1, status: "published",
  steps: [
    { step: 1, orgunitId: mechanicalDept, role: { en: "Department head" }, documentRequirement: "not_required" },
    { step: 2, orgunitId: registrarOffice, role: { en: "Registrar" }, documentRequirement: "mandatory_on_rejection" } ] }
```
The department decides first. If it approves, the registrar gets a task, and must attach a document only when rejecting.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university. |
| `code` | text (lowercased) |  |  | Stable name of the route. All versions of one route share it. |
| `version` | number |  | `1` | Version number, starting at 1. |
| `name` | Amharic + English text | yes |  | Title shown to users. |
| `description` | Amharic + English text |  |  | Optional explanation. |
| `organizationUnitId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Fill it for a route used by one unit only. Empty means the whole university. |
| `steps[]` | list of objects, see below |  |  | The approval steps, one per office. |
| `status` | `draft` \| `published` \| `retired` |  | `draft` | `draft` can be edited, `published` can be used, `retired` accepts no new requests. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `steps[]`

The approval steps, one per office. Order comes from `step`, not from the position in the list.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `orgunitId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) | yes |  | Office that decides this step. It is a unit, not a person. |
| `role` | Amharic + English text |  |  | Label for the expected approver, shown to users. It grants nothing. |
| `description` | Amharic + English text |  |  | Instructions for the approver. |
| `step` | number | yes |  | Step number. Lowest goes first. |
| `documentRequirement` | `not_required` \| `mandatory_on_approval` \| `mandatory_on_rejection` \| `mandatory_always` |  | `not_required` | When the approver must upload a document: never, when approving, when rejecting, or always. |

## Lifecycle

`draft` → `published` → `retired`. After publishing, do not edit the steps: running requests point to this exact version. To change the route, create the next version with the same `code`, publish it, then retire the old one. Requests already running finish on the old version.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `code`, `version` | **Unique** | Within one tenant, no two records may have the same `code` + `version`. |
| `tenantId`, `organizationUnitId`, `status` | Lookup | Makes it fast to find records by `organizationUnitId`, `status`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `organizationUnitId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `steps[].orgunitId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [PathwayChoiceWindowModel](../PathwayChoiceWindow/README.md) | `approvalWorkflowDefinitionId` |
| [PathwayChoiceWindowModel](../PathwayChoiceWindow/README.md) | `choiceWorkflowDefinitionId` |
| [AcademicPolicyVersionModel](../AcademicPolicyVersion/README.md) | `creditLoadRules.underloadWorkflowDefinitionId` |
| [AcademicPolicyVersionModel](../AcademicPolicyVersion/README.md) | `creditLoadRules.overloadWorkflowDefinitionId` |
| [RegistrationCampaignModel](../RegistrationCampaign/README.md) | `windows[].reviewAssignment.workflowDefinitionId` |
| [RegistrationCampaignModel](../RegistrationCampaign/README.md) | `windows[].reviewAssignment.groups[].workflowDefinitionId` |
| [RegistrationCampaignModel](../RegistrationCampaign/README.md) | `approvalWorkflowDefinitionId` |
| [WorkflowInstanceModel](../WorkflowInstance/README.md) | `definitionId` |
| [AdmissionApplicationModel](../AdmissionApplication/README.md) | `workflowDefinitionId` |
| [InitialStudentRegistrationModel](../InitialStudentRegistration/README.md) | `workflowDefinitionId` |
| [RegistrationExceptionRequestModel](../RegistrationExceptionRequest/README.md) | `workflowDefinitionId` |
| [StudentTermRegistrationModel](../StudentTermRegistration/README.md) | `workflowDefinitionId` |
| [CourseSelectionRequestModel](../CourseSelectionRequest/README.md) | `workflowDefinitionId` |
| [AssessmentSchemeVersionModel](../AssessmentSchemeVersion/README.md) | `workflowDefinitionId` |
| [AssessmentVersionModel](../AssessmentVersion/README.md) | `workflowDefinitionId` |
| [GradeReportSubmissionModel](../GradeReportSubmission/README.md) | `workflowDefinitionId` |
| [GradeChangeRequestModel](../GradeChangeRequest/README.md) | `workflowDefinitionId` |
| [AcademicCreditRecognitionModel](../AcademicCreditRecognition/README.md) | `workflowDefinitionId` |
| [StudentAcademicStandingModel](../StudentAcademicStanding/README.md) | `workflowDefinitionId` |
| [DisciplinaryCaseModel](../DisciplinaryCase/README.md) | `workflowDefinitionId` |
| [ReadmissionRequestModel](../ReadmissionRequest/README.md) | `workflowDefinitionId` |
| [GraduationApplicationModel](../GraduationApplication/README.md) | `workflowDefinitionId` |
| [DocumentIssuanceRequestModel](../DocumentIssuanceRequest/README.md) | `workflowDefinitionId` |
| [FeeScheduleVersionModel](../FeeScheduleVersion/README.md) | `approvalWorkflowDefinitionId` |
| [HousingApplicationModel](../HousingApplication/README.md) | `workflowDefinitionId` |
| [StudentServiceRequestModel](../StudentServiceRequest/README.md) | `workflowDefinitionId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Step numbers must be positive and not repeated.
- A published route needs at least one step.
- If a unit has its own route and there is also a university-wide one, the service must choose one clearly (normally the unit's own).
- The approver must be an active member with StaffAccess for that office.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Registration and enrollment](../tasks/REGISTRATION_AND_ENROLLMENT.md)
