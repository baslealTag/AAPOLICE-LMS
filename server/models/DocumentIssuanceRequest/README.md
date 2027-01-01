# DocumentIssuanceRequestModel

A request for an official document, followed from asking to delivery: payment, approval, creation and handing over.

## Who uses it and when

- **The student**, or someone with their permission, asks.
- **The registrar** approves.
- **The document service** creates the IssuedDocument.

## Example

```js
{ requestNumber: "DOC-2026-0055", studentId: saraStudent, documentType: "cumulative_transcript", copyType: "official", copies: 2,
  purpose: "employment", eligibility: { outcome: "eligible" }, invoiceId: transcriptFeeInvoice,
  delivery: { method: "pickup", receivedBy: "Sara Tesfaye", deliveredAt: "2026-05-14" },
  issuance: { attempts: 1, issuedDocumentId: saraTranscript }, status: "delivered" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `requestNumber` | text |  |  | Number people use. Given by the system. Its look is set in [RecordNumberFormatModel](../RecordNumberFormat/README.md). |
| `studentId` | id of [StudentModel](../Student/README.md) | yes |  | The student the document is about. |
| `enrollmentId` | id of [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) | yes |  | The program. |
| `documentType` | text (lowercased) | yes |  | Kind of document, the same values as in IssuedDocument. |
| `academicTermId` | id of [AcademicTermModel](../AcademicTerm/README.md) |  |  | The term, for documents about one term. |
| `graduationApplicationId` | id of [GraduationApplicationModel](../GraduationApplication/README.md) | sometimes |  | The graduation a certificate is for. Required when `documentType` is `temporary_certificate` or `degree_certificate`. |
| `copyType` | `official` \| `student_copy` |  | `official` | `official` or `student_copy`. |
| `language` | `en` \| `am` \| `bilingual` |  | `en` | Language wanted. |
| `copies` | number |  | `1` | Number of paper copies. A whole number, 1 or more. |
| `purpose` | `employment` \| `further_study` \| `scholarship` \| `visa` \| `personal` \| `other` |  |  | What it is for. |
| `purposeNote` | Amharic + English text |  |  | More detail. |
| `requestedBy` | id of [UserModel](../User/README.md) | yes |  | Person who asked. |
| `onBehalfOf` | `yes` \| `no` |  | `no` | `yes` when someone other than the student asks. A consent letter is then needed. |
| `attachmentPaths[]` | list of: text |  |  | Paths of private files, such as a consent letter. |
| `delivery` | object, see below |  |  | How the document reaches the receiver. |
| `eligibility` | object, see below |  |  | Last check for holds, debts and unapproved grades. |
| `invoiceId` | id of [StudentInvoiceModel](../StudentInvoice/README.md) |  |  | The fee. Empty when it is free. |
| `workflowDefinitionId` | id of [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |  |  | Approval route used. |
| `workflowInstanceId` | id of [WorkflowInstanceModel](../WorkflowInstance/README.md) |  |  | The running approval. |
| `issuance` | object, see below |  |  | Creating the document, a separate step after approval. |
| `status` | `draft` \| `submitted` \| `awaiting_payment` \| `under_review` \| `approved` \| `issued` \| `delivered` \| `rejected` \| `cancelled` |  | `draft` | See Lifecycle. |
| `submittedAt` | date |  |  | When it was sent. |
| `rejectionReason` | Amharic + English text |  |  | Why it was refused. |
| `cancelledAt` | date |  |  | When it was cancelled. |
| `cancelledBy` | id of [UserModel](../User/README.md) |  |  | Who cancelled it. |
| `cancellationReason` | Amharic + English text |  |  | Why. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `delivery`

How the document reaches the receiver.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `method` | `pickup` \| `download` \| `email` \| `post` \| `institution` |  | `pickup` | Way of delivery. |
| `recipientName` | text |  |  | Name of the receiver. |
| `institutionName` | text |  |  | Institution, when sent to one. |
| `email` | text (lowercased) |  |  | Email address. |
| `address` | text |  |  | Postal address. |
| `trackingNumber` | text |  |  | Number from the post or courier. |
| `deliveredAt` | date |  |  | When it was handed over or sent. |
| `deliveredBy` | id of [UserModel](../User/README.md) |  |  | Staff member who did it. |
| `receivedBy` | text |  |  | Person who collected it. |

### `eligibility`

Last check for holds, debts and unapproved grades.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `checkedAt` | date |  |  | When. |
| `outcome` | `not_checked` \| `eligible` \| `blocked` |  | `not_checked` | Result. |
| `blockingHoldIds[]` | list of: id of [StudentHoldModel](../StudentHold/README.md) |  |  | Holds that block it. |
| `reasons[]` | list of: text |  |  | Other reasons, as codes such as `cost_sharing_unsettled`. |

### `issuance`

Creating the document, a separate step after approval.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `idempotencyKey` | text |  |  | Key that makes a repeat safe. |
| `attempts` | number |  | `0` | Number of tries. |
| `lastAttemptAt` | date |  |  | Last try. |
| `lastError` | text |  |  | What went wrong last time. |
| `issuedDocumentId` | id of [IssuedDocumentModel](../IssuedDocument/README.md) |  |  | The document created, or the current one when this request is a reprint. |
| `issuedAt` | date |  |  | When. |

## Lifecycle

| Status | Meaning |
| --- | --- |
| `draft` | Being prepared |
| `submitted` | Sent |
| `awaiting_payment` | Fee not paid yet. Skipped when free. |
| `under_review` | Registrar is checking |
| `approved` | Allowed; document not created yet |
| `issued` | Document created |
| `delivered` | Handed over |
| `rejected` | Refused by the university |
| `cancelled` | Stopped before it was issued |

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `requestNumber` | **Unique**, only when `requestNumber` is set | Numbers do not repeat. |
| `tenantId`, `studentId`, `documentType`, `createdAt` | Lookup | A student's requests, newest first. |
| `tenantId`, `status`, `submittedAt` | Lookup | The registrar's waiting list, oldest first. |
| `tenantId`, `invoiceId` | Lookup | The request behind an invoice. |
| `tenantId`, `issuance.issuedDocumentId` | Lookup | The request behind a document. |
| `tenantId`, `workflowInstanceId` | **Unique**, only when `workflowInstanceId` is set | One approval belongs to one request. |
| `tenantId`, `issuance.idempotencyKey` | **Unique**, only when `issuance.idempotencyKey` is set | The same request does not create two documents. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `studentId` | [StudentModel](../Student/README.md) |
| `enrollmentId` | [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |
| `academicTermId` | [AcademicTermModel](../AcademicTerm/README.md) |
| `graduationApplicationId` | [GraduationApplicationModel](../GraduationApplication/README.md) |
| `requestedBy` | [UserModel](../User/README.md) |
| `delivery.deliveredBy` | [UserModel](../User/README.md) |
| `eligibility.blockingHoldIds[]` | [StudentHoldModel](../StudentHold/README.md) |
| `invoiceId` | [StudentInvoiceModel](../StudentInvoice/README.md) |
| `workflowDefinitionId` | [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |
| `workflowInstanceId` | [WorkflowInstanceModel](../WorkflowInstance/README.md) |
| `issuance.issuedDocumentId` | [IssuedDocumentModel](../IssuedDocument/README.md) |
| `cancelledBy` | [UserModel](../User/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [IssuedDocumentModel](../IssuedDocument/README.md) | `issuanceRequestId` |
| [IssuedDocumentRenderModel](../IssuedDocumentRender/README.md) | `issuanceRequestId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Check holds again just before issuing.
- Release a document only when the fee is paid.
- The student, enrollment and graduation belong together and to the same tenant.
- Issue a certificate with `issueCertificate` and ask `checkTranscript` before a transcript, both in `services/Finance/certificates.js`. They apply the debt rules. Every certificate answer, with its balances and policy version, is kept in [CertificateDecisionModel](../CertificateDecision/README.md).
- When nothing in the document changed, use the current IssuedDocument and add a render. Do not create a second document.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 11 transcripts and document issuance](../designs/BATCH_11_TRANSCRIPTS_AND_DOCUMENT_ISSUANCE.md)
