# StudentServiceChoiceModel

A student's choice between university meals and a monthly cash allowance. A student who takes the cash is called a **nonCafe** student. The choice starts on the first day of a month and stays in force until a newer approved choice starts.

## Who uses it and when

- **The student** asks, or staff enter it.
- **The student services office** approves or rejects it.
- **The monthly service run** reads it.

## Example

```js
{ studentId: hana, enrollmentId: hanaCivil, service: "meal", choice: "nonCafe", effectiveFrom: "2026-11-01",
  payoutAccount: { provider: "cbe", accountName: "Hana Tesfaye", accountNumber: "1000..." }, status: "approved" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the service may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Taken from the signed-in session, never from the request body, and every query is filtered by it. |
| `studentId` | id of [StudentModel](../Student/README.md) | yes |  | The student. |
| `enrollmentId` | id of [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) | yes |  | The program enrollment. One student can have several. |
| `service` | `meal` |  | `meal` | Only meals today. |
| `choice` | `in_kind` \| `nonCafe` \| `not_used` | yes |  | `in_kind` = cafeteria. `nonCafe` = monthly cash instead of meals. `not_used` = neither. |
| `effectiveFrom` | date | yes |  | First day of a month, UTC. |
| `payoutAccount` | object, see below |  |  | Where the cash is sent. For `nonCafe` only. **Hidden** from normal queries. |
| `status` | `submitted` \| `approved` \| `rejected` \| `cancelled` |  | `submitted` | See Lifecycle. |
| `decidedAt` | date |  |  | When it was decided. |
| `decidedBy` | id of [UserModel](../User/README.md) |  |  | Who decided. |
| `decisionNote` | text |  |  | Remark. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `payoutAccount`

Where the cash is sent. For `nonCafe` only. **Hidden** from normal queries.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `provider` | text (lowercased) |  |  | Bank or service, such as `cbe` or `telebirr`. |
| `accountName` | text |  |  | Name on the account. |
| `accountNumber` | text |  |  | Account number. |

## Lifecycle

| Status | Meaning |
| --- | --- |
| `submitted` | Waiting for a decision |
| `approved` | In force from `effectiveFrom` |
| `rejected` | Refused |
| `cancelled` | Withdrawn |

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `enrollmentId`, `service`, `effectiveFrom` | **Unique**, only when `status` is `approved` | Only one approved choice can start in a month. |
| `tenantId`, `status`, `createdAt` | Lookup | Choices waiting for a decision. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | One imported record is saved once. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `studentId` | [StudentModel](../Student/README.md) |
| `enrollmentId` | [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |
| `decidedBy` | [UserModel](../User/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [StudentServiceCostModel](../StudentServiceCost/README.md) | `source.subjectId` |
| [StudentAllowancePaymentModel](../StudentAllowancePayment/README.md) | `serviceChoiceId` |

## Rules the schema does not enforce

The services in `services/Finance/` check these. Code that writes to the collection directly must check them too.

- `nonCafe` needs a policy with `mealAllowance: "yes"` and a full `payoutAccount`.
- A choice cannot start in a month whose meals are already recorded.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 14 financial policies and cost sharing](../designs/BATCH_14_FINANCIAL_POLICIES_AND_COST_SHARING.md)
