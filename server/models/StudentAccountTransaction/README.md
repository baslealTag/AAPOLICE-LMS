# StudentAccountTransactionModel

One line in a student's account statement. Lines are only added, never changed or deleted, so the balance on any day can be proved.

## Who uses it and when

- **The billing and payment services** add lines.
- **Finance** adds approved adjustments.
- **The student** sees the statement.

## Example

| sequence | entryType | direction | amount | balanceAfter |
| --- | --- | --- | --- | --- |
| 1 | `charge` | `debit` | 8300.00 | 8300.00 |
| 2 | `discount` | `credit` | 2000.00 | 6300.00 |
| 3 | `payment` | `credit` | 3000.00 | 3300.00 |

Abebe owes 3300.00 birr.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `studentId` | id of [StudentModel](../Student/README.md) |  |  | The student. Always filled in. |
| `costSharingAccountId` | id of [StudentCostSharingAccountModel](../StudentCostSharingAccount/README.md) |  | `null` | `null` = the ordinary account (invoices). Set = that cost-sharing debt. |
| `sponsorId` | id of [SponsorModel](../Sponsor/README.md) |  | `null` | Set = what this sponsor owes for the student, not what the student owes. |
| `serviceCostId` | id of [StudentServiceCostModel](../StudentServiceCost/README.md) |  |  | The service cost behind a cost-sharing charge. |
| `enrollmentId` | id of [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |  |  | The program. |
| `academicTermId` | id of [AcademicTermModel](../AcademicTerm/README.md) |  |  | The term. |
| `currency` | text (uppercased) |  | `ETB` | Currency code. |
| `sequence` | number |  |  | 1, 2, 3 … for each student and currency. |
| `entryType` | `opening_balance` \| `charge` \| `discount` \| `waiver` \| `penalty` \| `payment` \| `refund` \| `adjustment` \| `reversal` |  |  | Why the balance changed. |
| `direction` | `debit` \| `credit` |  |  | `debit` = owes more, `credit` = owes less. |
| `amount` | exact decimal |  |  | Amount. Always positive. |
| `balanceAfter` | exact decimal |  |  | Balance of **this account** after this line. The ordinary account and each cost-sharing account have their own. Positive = the student owes; negative = the student has credit. |
| `description` | Amharic + English text |  |  | Text on the statement. |
| `reason` | text |  |  | Staff explanation of a waiver, adjustment or reversal. |
| `invoiceId` | id of [StudentInvoiceModel](../StudentInvoice/README.md) |  |  | The invoice behind it. |
| `paymentId` | id of [PaymentModel](../Payment/README.md) |  |  | The payment behind it. |
| `reversesTransactionId` | id of [StudentAccountTransactionModel](../StudentAccountTransaction/README.md) |  |  | For a reversal: the line it cancels. |
| `workflowInstanceId` | id of [WorkflowInstanceModel](../WorkflowInstance/README.md) |  |  | Approval of a manual adjustment. |
| `idempotencyKey` | text |  |  | Key that stops the same line from being added twice. |
| `postedAt` | date |  | now | Accounting date. |
| `postedBy` | id of [UserModel](../User/README.md) |  |  | Who added it. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Lifecycle

None. A line is final. A mistake is corrected with a `reversal` line in the opposite direction, then the right line.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `studentId`, `currency`, `sequence` | **Unique** | Statement in order. Also stops two lines from being added on the same balance. |
| `tenantId`, `idempotencyKey` | **Unique**, only when `idempotencyKey` is set | The same line is added once. |
| `tenantId`, `reversesTransactionId` | **Unique**, only when `reversesTransactionId` is set | A line can be reversed once. |
| `tenantId`, `invoiceId` | Lookup | Lines of an invoice. |
| `tenantId`, `paymentId` | Lookup | Lines of a payment. |
| `tenantId`, `academicTermId`, `entryType` | Lookup | Charges or payments of a term. |
| `tenantId`, `postedAt` | Lookup | Newest lines of the university. |
| `tenantId`, `costSharingAccountId`, `sequence` | Lookup | Statement of one cost-sharing debt, newest first. |
| `tenantId`, `sponsorId`, `postedAt` | Lookup | Newest lines of a sponsor. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `studentId` | [StudentModel](../Student/README.md) |
| `enrollmentId` | [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |
| `academicTermId` | [AcademicTermModel](../AcademicTerm/README.md) |
| `invoiceId` | [StudentInvoiceModel](../StudentInvoice/README.md) |
| `paymentId` | [PaymentModel](../Payment/README.md) |
| `reversesTransactionId` | [StudentAccountTransactionModel](../StudentAccountTransaction/README.md) |
| `workflowInstanceId` | [WorkflowInstanceModel](../WorkflowInstance/README.md) |
| `postedBy` | [UserModel](../User/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |
| `costSharingAccountId` | [StudentCostSharingAccountModel](../StudentCostSharingAccount/README.md) |
| `serviceCostId` | [StudentServiceCostModel](../StudentServiceCost/README.md) |
| `sponsorId` | [SponsorModel](../Sponsor/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [StudentAccountTransactionModel](../StudentAccountTransaction/README.md) | `reversesTransactionId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Add the line in the same transaction as the invoice or payment change.
- If saving fails because the `sequence` is taken, read the newest balance and try again.
- An applicant has no Student yet. Add the lines for their fees when the Student is created.

## See also

- [Batch 14 financial policies and cost sharing](../designs/BATCH_14_FINANCIAL_POLICIES_AND_COST_SHARING.md)
- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 12 fees and payments](../designs/BATCH_12_FEES_AND_PAYMENTS.md)
