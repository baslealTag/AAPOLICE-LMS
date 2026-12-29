# StudentAllowancePaymentModel

One student's cash allowance for one month, from calculation to bank transfer. It is separate from [Payment](../Payment/README.md), because it is money the university gives and it belongs to no invoice.

## Who uses it and when

- **The monthly service run** calculates it.
- **Finance** approves it, pays it and enters the bank reference.

## Example

```js
{ studentId: hana, month: "2026-11-01", amount: "1500.00", serviceChoiceId: hanaCash, serviceCostId: hanaNov,
  provider: "cbe", providerReference: "FT2611...", status: "paid", paidAt: "2026-11-28" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the service may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Taken from the signed-in session, never from the request body, and every query is filtered by it. |
| `studentId` | id of [StudentModel](../Student/README.md) | yes |  | The student. |
| `enrollmentId` | id of [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) | yes |  | The program enrollment. One student can have several. |
| `serviceChoiceId` | id of [StudentServiceChoiceModel](../StudentServiceChoice/README.md) | yes |  | The approved cash choice. |
| `serviceCostId` | id of [StudentServiceCostModel](../StudentServiceCost/README.md) | yes |  | The cost for the same month. It stays pending until this is paid. |
| `month` | date | yes |  | First day of the month, UTC. |
| `amount` | exact decimal | yes |  | Amount. |
| `currency` | text (uppercased) |  | `ETB` | Currency code. |
| `payoutAccount` | object, see below |  |  | Copy of the account in the choice. **Hidden** from normal queries. |
| `provider` | text (lowercased) |  |  | Bank or service that sent the money. |
| `providerReference` | text |  |  | Transaction number **from the bank**. |
| `status` | `calculated` \| `approved` \| `paid` \| `failed` \| `cancelled` \| `returned` |  | `calculated` | See Lifecycle. |
| `approvedAt` | date |  |  | When it was approved. |
| `approvedBy` | id of [UserModel](../User/README.md) |  |  | Who approved it. |
| `paidAt` | date |  |  | When the money was sent. |
| `statusReason` | text |  |  | Why it failed, was cancelled or was returned. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `payoutAccount`

Copy of the account in the choice. **Hidden** from normal queries.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `provider` | text (lowercased) |  |  | Bank or service. |
| `accountName` | text |  |  | Name on the account. |
| `accountNumber` | text |  |  | Account number. |

## Lifecycle

| Status | Meaning |
| --- | --- |
| `calculated` | Waiting for approval |
| `approved` | May be paid |
| `paid` | Money sent; the cost is posted |
| `failed` | Transfer failed; it may be approved again |
| `cancelled` | Will not be paid |
| `returned` | The bank sent paid money back; the cost is reversed |

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `serviceCostId` | **Unique** | One allowance per cost. |
| `tenantId`, `month`, `status` | Lookup | Allowances of a month. |
| `tenantId`, `studentId`, `month` | Lookup | A student's allowances, newest first. |
| `tenantId`, `provider`, `providerReference` | **Unique**, only when `status` is `paid` and `provider` is set and `providerReference` is set | One bank transfer is used once. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | One imported record is saved once. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `studentId` | [StudentModel](../Student/README.md) |
| `enrollmentId` | [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |
| `serviceChoiceId` | [StudentServiceChoiceModel](../StudentServiceChoice/README.md) |
| `serviceCostId` | [StudentServiceCostModel](../StudentServiceCost/README.md) |
| `approvedBy` | [UserModel](../User/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

No other model.

## Rules the schema does not enforce

The services in `services/Finance/` check these. Code that writes to the collection directly must check them too.

- Only an approved allowance can be paid.
- Paying it posts the service cost in the same transaction.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 14 financial policies and cost sharing](../designs/BATCH_14_FINANCIAL_POLICIES_AND_COST_SHARING.md)
