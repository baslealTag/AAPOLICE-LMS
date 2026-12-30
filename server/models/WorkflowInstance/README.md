# WorkflowInstanceModel

One running approval for one record, for example the approval of Abebe's add/drop request. It remembers which route it follows, how far it has come, and the final result.

## Who uses it and when

- **The service handling a submission** creates it when something needs approval.
- **Students and staff** see its status as "waiting for department", "approved" and so on.
- **The workflow service** moves it forward each time a WorkflowTask is decided.

## Example

```js
{ definitionId: addDropApprovalV1, subjectType: "CourseSelectionRequestModel", subjectId: "665f…",
  requestedBy: abebeUser, currentStep: 2, status: "in_progress" }
```
Step 1 (department) is approved, step 2 (registrar) is waiting.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university. |
| `definitionId` | id of [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |  |  | The exact route version being followed. |
| `subjectType` | text |  |  | What kind of record is being approved, by model name. |
| `subjectId` | text |  |  | Id of that record, as text. |
| `requestedBy` | id of [UserModel](../User/README.md) |  |  | Who asked for the approval. |
| `organizationUnitId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | The unit the request belongs to. |
| `formSubmissionId` | id of [FormSubmissionModel](../FormSubmission/README.md) |  |  | Supporting form answers, if a form was filled in. |
| `reviewContext` | object, see below |  |  | Filled only for registration campaign requests. |
| `idempotencyKey` | text |  |  | System-made key that stops the same request from starting two approvals. |
| `currentStep` | number |  |  | Step number waiting for a decision. |
| `status` | `pending` \| `in_progress` \| `approved` \| `rejected` |  | `pending` | See Lifecycle. |
| `revision` | number |  | `0` | Counter used to detect two people acting on the same state. |
| `completedAt` | date |  |  | When it was finally approved or rejected. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `reviewContext`

Filled only for registration campaign requests. It says which campaign window and reviewing team the request was routed to.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `campaignId` | id of [RegistrationCampaignModel](../RegistrationCampaign/README.md) |  |  | The campaign. |
| `campaignWindowId` | id (no `ref`) |  |  | The window inside that campaign's `windows` list. |
| `reviewGroupId` | id (no `ref`) |  |  | The reviewing team inside that window. |
| `assignmentSequence` | number |  |  | Position in the turn order used to share requests between teams. |
| `assignedAt` | date |  |  | When it was routed to the team. |

## Lifecycle

| Status | Meaning |
| --- | --- |
| `pending` | Started, nobody has approved yet |
| `in_progress` | At least one step approved, more remain |
| `approved` | Every step approved |
| `rejected` | Any one step rejected; later steps are never asked |

`approved` and `rejected` are final. There is no "cancelled" and no "send back". A corrected request starts a **new** instance.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `idempotencyKey` | **Unique**, only when `idempotencyKey` is set | The same request cannot start twice. |
| `tenantId`, `subjectType`, `subjectId` | Lookup | Finds the approvals of a given record. |
| `tenantId`, `definitionId`, `status` | Lookup | Finds requests still running on a route version. |
| `tenantId`, `reviewContext.campaignId`, `reviewContext.campaignWindowId`, `reviewContext.reviewGroupId`, `status` | Lookup | The work list of one reviewing team in a campaign. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `definitionId` | [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |
| `requestedBy` | [UserModel](../User/README.md) |
| `organizationUnitId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `formSubmissionId` | [FormSubmissionModel](../FormSubmission/README.md) |
| `reviewContext.campaignId` | [RegistrationCampaignModel](../RegistrationCampaign/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Ids without a `ref`** (`populate` does not work on these; the field tables say what each one identifies): `reviewContext.campaignWindowId`, `reviewContext.reviewGroupId`.

**Pointed to by**

| Model | Field |
| --- | --- |
| [PathwayChoiceWindowModel](../PathwayChoiceWindow/README.md) | `approvalWorkflowInstanceId` |
| [StudentProgramPlacementModel](../StudentProgramPlacement/README.md) | `workflowInstanceId` |
| [StudentPathwayChoiceModel](../StudentPathwayChoice/README.md) | `workflowInstanceId` |
| [CMSContentModel](../CMSContent/README.md) | `workflowInstanceId` |
| [RegistrationCampaignModel](../RegistrationCampaign/README.md) | `approvalWorkflowInstanceId` |
| [WorkflowTaskModel](../WorkflowTask/README.md) | `instanceId` |
| [AdmissionApplicationModel](../AdmissionApplication/README.md) | `workflowInstanceId` |
| [InitialStudentRegistrationModel](../InitialStudentRegistration/README.md) | `workflowInstanceId` |
| [RegistrationExceptionRequestModel](../RegistrationExceptionRequest/README.md) | `workflowInstanceId` |
| [StudentTermRegistrationModel](../StudentTermRegistration/README.md) | `creditLimit.exceptionWorkflowInstanceId` |
| [StudentTermRegistrationModel](../StudentTermRegistration/README.md) | `workflowInstanceId` |
| [CourseSelectionRequestModel](../CourseSelectionRequest/README.md) | `workflowInstanceId` |
| [CourseTeachingPlanModel](../CourseTeachingPlan/README.md) | `approvalWorkflowInstanceId` |
| [AssessmentSchemeVersionModel](../AssessmentSchemeVersion/README.md) | `workflowInstanceId` |
| [AssessmentVersionModel](../AssessmentVersion/README.md) | `workflowInstanceId` |
| [GradeReportSubmissionModel](../GradeReportSubmission/README.md) | `workflowInstanceId` |
| [GradeChangeRequestModel](../GradeChangeRequest/README.md) | `workflowInstanceId` |
| [AcademicCreditRecognitionModel](../AcademicCreditRecognition/README.md) | `workflowInstanceId` |
| [StudentAcademicStandingModel](../StudentAcademicStanding/README.md) | `workflowInstanceId` |
| [DisciplinaryCaseModel](../DisciplinaryCase/README.md) | `workflowInstanceId` |
| [ReadmissionRequestModel](../ReadmissionRequest/README.md) | `workflowInstanceId` |
| [GraduationApplicationModel](../GraduationApplication/README.md) | `workflowInstanceId` |
| [DocumentIssuanceRequestModel](../DocumentIssuanceRequest/README.md) | `workflowInstanceId` |
| [FeeScheduleVersionModel](../FeeScheduleVersion/README.md) | `approvalWorkflowInstanceId` |
| [StudentInvoiceModel](../StudentInvoice/README.md) | `discounts[].workflowInstanceId` |
| [PaymentModel](../Payment/README.md) | `workflowInstanceId` |
| [StudentAccountTransactionModel](../StudentAccountTransaction/README.md) | `workflowInstanceId` |
| [HousingApplicationModel](../HousingApplication/README.md) | `workflowInstanceId` |
| [StudentServiceRequestModel](../StudentServiceRequest/README.md) | `workflowInstanceId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Update the task and the instance in one transaction.
- Refuse decisions on a step other than `currentStep`.
- Approval here does not change the subject by itself. The service must then carry it out, for example create the course registrations, and must be safe to run twice.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
