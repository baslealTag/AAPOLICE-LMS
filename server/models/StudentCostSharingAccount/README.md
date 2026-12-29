# StudentCostSharingAccountModel

One student's cost-sharing agreement and debt for one program enrollment. The lines in [StudentAccountTransaction](../StudentAccountTransaction/README.md) prove the balance; the totals here are a copy for quick reading.

## Who uses it and when

- **The student** signs the agreement and finance approves it.
- **Term registration and the monthly service run** add costs.
- **Graduates** repay it.
- **Certificates** read its balance.

## Example

```js
{ studentId: hana, enrollmentId: hanaCivil, financialPolicyVersionId: regular1, currency: "ETB",
  agreement: { status: "approved", signedAt: "2026-09-12", documentPath: "agreements/hana.pdf" },
  totals: { serviceCost: "29000.00", governmentFunded: "17000.00", studentObligation: "12000.00",
            repaid: "0.00", waived: "0.00", adjusted: "0.00", balance: "12000.00" }, status: "accruing" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the service may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Taken from the signed-in session, never from the request body, and every query is filtered by it. |
| `studentId` | id of [StudentModel](../Student/README.md) | yes |  | The student. |
| `enrollmentId` | id of [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) | yes |  | The program enrollment. One student can have several. |
| `financialPolicyVersionId` | id of [FinancialPolicyVersionModel](../FinancialPolicyVersion/README.md) | yes |  | Policy it was opened under. Each cost keeps its own version. |
| `agreement` | object, see below |  |  | The signed agreement and the decision on it. |
| `currency` | text (uppercased) |  | `ETB` | Currency code. |
| `totals` | object, see below |  |  | Calculated by the system after every posting. |
| `status` | `accruing` \| `due` \| `settled` \| `cancelled` |  | `accruing` | See Lifecycle. |
| `endReason` | `graduated` \| `withdrawn` \| `dismissed` \| `transferred` \| `other` |  |  | Why study ended. |
| `endedAt` | date |  |  | When study ended. |
| `dueAt` | date |  |  | `endedAt` plus the policy's `graceMonths`. |
| `settledAt` | date |  |  | When the balance reached 0 after study. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `agreement`

The signed agreement and the decision on it.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `status` | `pending` \| `approved` \| `rejected` |  | `pending` | Only `approved` counts as sponsored. |
| `signedAt` | date |  |  | When the student signed. |
| `documentPath` | text |  |  | Path of the private file. |
| `decidedAt` | date |  |  | When it was decided. |
| `decidedBy` | id of [UserModel](../User/README.md) |  |  | Who decided. |
| `note` | text |  |  | Remark. |

### `totals`

Calculated by the system after every posting.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `serviceCost` | exact decimal |  | `0` | Full cost of all services. |
| `governmentFunded` | exact decimal |  | `0` | Part paid by the government. |
| `studentObligation` | exact decimal |  | `0` | Part the student must repay. |
| `opening` | exact decimal |  | `0` | Debt from the records used before this system. Entered once. |
| `repaid` | exact decimal |  | `0` | Confirmed repayments. |
| `waived` | exact decimal |  | `0` | Forgiven by decision. |
| `adjusted` | exact decimal |  | `0` | Corrections. May be negative. |
| `balance` | exact decimal |  | `0` | `opening` + `studentObligation` + `adjusted` - `repaid` - `waived`. |

## Lifecycle

| Status | Meaning |
| --- | --- |
| `accruing` | The student is studying and costs are added |
| `due` | Study ended with a balance |
| `settled` | Study ended and nothing is owed |
| `cancelled` | Opened by mistake |

If a repayment is reversed after settlement, `settled` goes back to `due`.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `enrollmentId` | **Unique** | One account per enrollment. |
| `tenantId`, `studentId` | Lookup | A student's accounts. |
| `tenantId`, `status`, `dueAt` | Lookup | Accounts that are due. |
| `tenantId`, `agreement.status`, `createdAt` | Lookup | Agreements waiting for a decision. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | One imported record is saved once. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `studentId` | [StudentModel](../Student/README.md) |
| `enrollmentId` | [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |
| `financialPolicyVersionId` | [FinancialPolicyVersionModel](../FinancialPolicyVersion/README.md) |
| `agreement.decidedBy` | [UserModel](../User/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [PaymentModel](../Payment/README.md) | `costSharingAccountId` |
| [PaymentModel](../Payment/README.md) | `allocations[].costSharingAccountId` |
| [StudentAccountTransactionModel](../StudentAccountTransaction/README.md) | `costSharingAccountId` |
| [StudentServiceCostModel](../StudentServiceCost/README.md) | `costSharingAccountId` |

## Rules the schema does not enforce

The services in `services/Finance/` check these. Code that writes to the collection directly must check them too.

- Totals change only together with a ledger line, in one transaction.
- A repayment or waiver is never more than the balance.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 14 financial policies and cost sharing](../designs/BATCH_14_FINANCIAL_POLICIES_AND_COST_SHARING.md)
