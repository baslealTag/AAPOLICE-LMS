# RegistrationExceptionRequestModel

A request to let **one named person** act after a window has closed, for example to register late because of illness. If approved, it opens a short personal opportunity; the window stays closed for everyone else.

## Who uses it and when

- **The student or applicant**, or staff for them, files it with a reason and evidence.
- **Reviewers** approve, possibly with shorter dates than requested.
- **Admission and registration services** check it when the normal window is closed.

## Example

```js
{ requestNumber: "REX-2026-0014", exceptionType: "term_registration", campaignId: s1, campaignWindowId: registrationWindow,
  personId: abebe, targetEnrollmentId: abebeBsc, reason: { en: "In hospital", am: "ሆስፒታል ተኝቼ ነበር" },
  requestedOpensAt: "2026-09-18T05:00Z", requestedClosesAt: "2026-09-25T21:00Z",
  approvedOpensAt:  "2026-09-18T05:00Z", approvedClosesAt:  "2026-09-21T21:00Z", status: "approved" }
```
He asked for a week and got three days.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `requestNumber` | text |  |  | Number made by the system. May be empty while a draft. Its look is set in [RecordNumberFormatModel](../RecordNumberFormat/README.md). |
| `exceptionType` | `application` \| `initial_registration` \| `term_registration` |  |  | What was missed. Must match the purpose of the missed window. |
| `campaignId` | id of [RegistrationCampaignModel](../RegistrationCampaign/README.md) |  |  | The campaign. |
| `campaignWindowId` | id (no `ref`) |  |  | The missed window, an item in the campaign's `windows[]`. |
| `personId` | id of [PersonModel](../Person/README.md) |  |  | The person who gets the extra time. |
| `admissionApplicationId` | id of [AdmissionApplicationModel](../AdmissionApplication/README.md) |  |  | Their application. Needed for type `initial_registration`. |
| `targetEnrollmentId` | id of [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |  |  | Their program enrollment. Needed for type `term_registration`. |
| `requestedBy` | id of [UserModel](../User/README.md) |  |  | Account that filed it. |
| `onBehalfOf` | `yes` \| `no` |  | `no` | `yes` when staff filed it for the person. |
| `reason` | Amharic + English text | yes |  | Why the window was missed. |
| `attachmentEvidence[]` | list of: text |  |  | Paths of private evidence files. |
| `requestedOpensAt` | date |  |  | Start asked for. |
| `requestedClosesAt` | date |  |  | End asked for. |
| `approvedOpensAt` | date |  |  | Start granted, included. |
| `approvedClosesAt` | date |  |  | End granted, **not** included. |
| `workflowDefinitionId` | id of [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |  |  | Approval route used. |
| `workflowInstanceId` | id of [WorkflowInstanceModel](../WorkflowInstance/README.md) |  |  | The running approval. |
| `status` | `draft` \| `pending` \| `approved` \| `rejected` \| `cancelled` |  | `draft` | See Lifecycle. |
| `usage` | object, see below |  |  | What the exception was used for. |
| `cancelledAt` | date |  |  | When it was cancelled. |
| `cancelledBy` | id of [UserModel](../User/README.md) |  |  | Who cancelled it. |
| `cancellationReason` | Amharic + English text |  |  | Why. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `usage`

What the exception was used for. Empty until used.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `usedAt` | date |  |  | When it was used. |
| `subjectType` | `AdmissionApplicationModel` \| `InitialStudentRegistrationModel` \| `StudentTermRegistrationModel` |  |  | Model of the record opened with it. |
| `subjectId` | id of the model named in `usage.subjectType` |  |  | That record. `populate` works, using `subjectType`. |

## Lifecycle

`draft` → `pending` → `approved` or `rejected`. `cancelled` when withdrawn or called off. An approved request is **used** once, when `usage` is filled. There is no expired status.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `requestNumber` | **Unique**, only when `requestNumber` is set | Each request number exists once. |
| `tenantId`, `personId`, `campaignId`, `campaignWindowId`, `status` | Lookup | Does this person have an exception for this window? |
| `tenantId`, `campaignId`, `campaignWindowId`, `status`, `approvedClosesAt` | Lookup | Exceptions of a window and when they end. |
| `tenantId`, `targetEnrollmentId`, `status` | Lookup | Makes it fast to find records by `targetEnrollmentId`, `status`. |
| `tenantId`, `admissionApplicationId` | Lookup | Makes it fast to find records by `admissionApplicationId`. |
| `tenantId`, `workflowInstanceId` | **Unique**, only when `workflowInstanceId` is set | One approval belongs to one request. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `campaignId` | [RegistrationCampaignModel](../RegistrationCampaign/README.md) |
| `personId` | [PersonModel](../Person/README.md) |
| `admissionApplicationId` | [AdmissionApplicationModel](../AdmissionApplication/README.md) |
| `targetEnrollmentId` | [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |
| `requestedBy` | [UserModel](../User/README.md) |
| `workflowDefinitionId` | [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |
| `workflowInstanceId` | [WorkflowInstanceModel](../WorkflowInstance/README.md) |
| `cancelledBy` | [UserModel](../User/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Ids without a `ref`** (`populate` does not work on these; the field tables say what each one identifies): `campaignWindowId`.

**Pointed to by**

| Model | Field |
| --- | --- |
| [AdmissionApplicationModel](../AdmissionApplication/README.md) | `registrationExceptionRequestId` |
| [InitialStudentRegistrationModel](../InitialStudentRegistration/README.md) | `registrationExceptionRequestId` |
| [StudentTermRegistrationModel](../StudentTermRegistration/README.md) | `registrationExceptionRequestId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- It can be used only when `approved`, inside the approved dates, and `usage` is empty.
- The approved dates are written only by the approval service.
- It gives time, nothing else. Normal checks and approvals still apply to the registration itself.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 04 admission and initial registration](../designs/BATCH_04_ADMISSION_AND_INITIAL_REGISTRATION.md)
