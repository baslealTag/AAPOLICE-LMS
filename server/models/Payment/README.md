# PaymentModel

Money received from a student or sponsor, or paid back to a student. One payment can pay several invoices.

## Who uses it and when

- **The student** pays and uploads the slip, or a provider reports it.
- **Finance** checks and confirms it.
- **StudentInvoice** and the student account are updated from it.

## Example

```js
{ paymentNumber: "RCT-2026-00981", direction: "incoming", personId: abebe, studentId: abebeStudent, payerType: "student",
  method: "mobile_money", provider: "telebirr", providerReference: "CJ82K1", amount: "3000.00", paidAt: "2026-10-05T07:12Z",
  allocations: [ { invoiceId: inv412, amount: "3000.00" } ], unallocatedAmount: "0.00", status: "confirmed", current: "yes" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `paymentNumber` | text |  |  | Our receipt number. Given by the system. Its look is set in [RecordNumberFormatModel](../RecordNumberFormat/README.md). |
| `direction` | `incoming` \| `refund` |  | `incoming` | `incoming` = money received, `refund` = money paid back. |
| `personId` | id of [PersonModel](../Person/README.md) | sometimes |  | Person it is for. Required, except when `payerType` is `sponsor` or `government`. |
| `studentId` | id of [StudentModel](../Student/README.md) |  |  | The student. Empty for an applicant or such a sponsor payment. |
| `payerType` | `student` \| `family` \| `sponsor` \| `government` \| `other` |  | `student` | Who paid. |
| `payerName` | text |  |  | Name of the payer. |
| `sponsorId` | id of [SponsorModel](../Sponsor/README.md) |  |  | A registered sponsor. The payment then has no `studentId`. |
| `method` | `bank_transfer` \| `bank_deposit` \| `mobile_money` \| `card` \| `cash` \| `cheque` \| `other` |  |  | Way of paying. |
| `provider` | text (lowercased) |  |  | Bank or service, such as `cbe` or `telebirr`. Stored in lowercase. |
| `providerReference` | text |  |  | Transaction number **from the provider**. |
| `currency` | text (uppercased) |  | `ETB` | Currency code. |
| `amount` | exact decimal |  |  | Amount. Always positive, refunds too. |
| `paidAt` | date |  |  | When the payer paid. |
| `costSharingAccountId` | id of [StudentCostSharingAccountModel](../StudentCostSharingAccount/README.md) |  |  | Set when the whole payment repays a cost-sharing debt. It then has no `allocations`. |
| `allocations[]` | list of objects, see below |  |  | How the money is divided between invoices. |
| `unallocatedAmount` | exact decimal |  | `0` | Money not given to an invoice yet: credit of the student, or of the sponsor when there is no `studentId`. Calculated by the system. |
| `evidencePaths[]` | list of: text |  |  | Paths of private files, such as the bank slip. |
| `verification` | object, see below |  |  | The check with the bank or provider. |
| `refundOfPaymentId` | id of [PaymentModel](../Payment/README.md) |  |  | For a refund: the payment being returned. |
| `refundReason` | Amharic + English text |  |  | For a refund: why. |
| `refundAccount` | object, see below (hidden from queries by default) |  |  | For a refund: the account to pay into, at the bank in `provider`. |
| `workflowInstanceId` | id of [WorkflowInstanceModel](../WorkflowInstance/README.md) |  |  | Approval of a refund. |
| `receiptDocumentId` | id of [IssuedDocumentModel](../IssuedDocument/README.md) |  |  | The receipt. |
| `idempotencyKey` | text |  |  | Key that stops the same payment from being saved twice. |
| `status` | `pending` \| `confirmed` \| `rejected` \| `cancelled` \| `reversed` |  | `pending` | See Lifecycle. |
| `current` | `yes` \| `no` |  | `yes` | `no` once rejected, cancelled or reversed. |
| `confirmedAt` | date |  |  | When it was confirmed. |
| `reversedAt` | date |  |  | When it was reversed. |
| `reversedBy` | id of [UserModel](../User/README.md) |  |  | Who reversed it. |
| `statusReason` | Amharic + English text |  |  | Why it was rejected, cancelled or reversed. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `allocations[]`

How the money is divided between invoices.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `invoiceId` | id of [StudentInvoiceModel](../StudentInvoice/README.md) |  |  | The invoice. |
| `costSharingAccountId` | id of [StudentCostSharingAccountModel](../StudentCostSharingAccount/README.md) |  |  | Instead of an invoice, in a sponsor's payment: the debt it repays. |
| `amount` | exact decimal |  |  | Part given to it. |
| `allocatedAt` | date |  |  | When. |
| `allocatedBy` | id of [UserModel](../User/README.md) |  |  | Who. |

### `verification`

The check with the bank or provider.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `method` | `automatic` \| `manual` |  |  | Automatic or by a person. |
| `verifiedAt` | date |  |  | When. |
| `verifiedBy` | id of [UserModel](../User/README.md) |  |  | Who. |
| `note` | text |  |  | Remark. |

### `refundAccount`

For a refund: the account to pay into, at the bank in `provider`. **Hidden** from normal queries.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `accountName` | text |  |  | Name on the account. |
| `accountNumber` | text |  |  | Account number. |

## Lifecycle

| Status | Meaning | Changes the invoice? | `current` |
| --- | --- | --- | --- |
| `pending` | Not checked yet | no | `yes` |
| `confirmed` | Money really arrived, or was paid back | yes | `yes` |
| `rejected` | Check failed | no | `no` |
| `cancelled` | Stopped before confirmation | no | `no` |
| `reversed` | Confirmed, but did not hold, such as a bounced cheque | the effect is undone | `no` |

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `paymentNumber` | **Unique**, only when `paymentNumber` is set | Receipt numbers do not repeat. |
| `tenantId`, `provider`, `providerReference` | **Unique**, only when `current` is `yes` and `provider` is set and `providerReference` is set | The same bank or telebirr transaction cannot be used twice. |
| `tenantId`, `idempotencyKey` | **Unique**, only when `idempotencyKey` is set | The same payment is saved once. |
| `tenantId`, `studentId`, `status`, `paidAt` | Lookup | A student's payments, newest first. |
| `tenantId`, `personId`, `status` | Lookup | A person's payments, applicants included. |
| `tenantId`, `sponsorId`, `status` | Lookup | A sponsor's payments. |
| `tenantId`, `allocations.invoiceId` | Lookup | Payments of an invoice. |
| `tenantId`, `status`, `createdAt` | Lookup | Payments waiting to be checked. |
| `tenantId`, `refundOfPaymentId` | Lookup | Refunds of a payment. |
| `tenantId`, `workflowInstanceId` | **Unique**, only when `workflowInstanceId` is set | One approval belongs to one refund. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `personId` | [PersonModel](../Person/README.md) |
| `studentId` | [StudentModel](../Student/README.md) |
| `allocations[].invoiceId` | [StudentInvoiceModel](../StudentInvoice/README.md) |
| `allocations[].allocatedBy` | [UserModel](../User/README.md) |
| `verification.verifiedBy` | [UserModel](../User/README.md) |
| `refundOfPaymentId` | [PaymentModel](../Payment/README.md) |
| `workflowInstanceId` | [WorkflowInstanceModel](../WorkflowInstance/README.md) |
| `receiptDocumentId` | [IssuedDocumentModel](../IssuedDocument/README.md) |
| `reversedBy` | [UserModel](../User/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |
| `costSharingAccountId` | [StudentCostSharingAccountModel](../StudentCostSharingAccount/README.md) |
| `sponsorId` | [SponsorModel](../Sponsor/README.md) |
| `allocations[].costSharingAccountId` | [StudentCostSharingAccountModel](../StudentCostSharingAccount/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [PaymentModel](../Payment/README.md) | `refundOfPaymentId` |
| [StudentAccountTransactionModel](../StudentAccountTransaction/README.md) | `paymentId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Confirming, updating invoice totals and adding account lines happen in one transaction.
- Allocations may not be more than the payment, nor more than an invoice's balance.
- Payment and invoice need the same currency.
- Never store card numbers or bank passwords.

## See also

- [Batch 14 financial policies and cost sharing](../designs/BATCH_14_FINANCIAL_POLICIES_AND_COST_SHARING.md)
- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 12 fees and payments](../designs/BATCH_12_FEES_AND_PAYMENTS.md)
