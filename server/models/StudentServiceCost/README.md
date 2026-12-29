# StudentServiceCostModel

What one service cost for one student in one period, split into the part the government funds and the part the student owes. It is never edited after posting; a mistake is reversed and recorded again.

## Who uses it and when

- **Term registration** records tuition and other term costs.
- **The monthly service run** records dormitory, meals and meal cash.
- **Finance** reads it to report what was spent and who carries it.

## Example

```js
{ studentId: hana, category: "tuition", periodKey: "term:64f...:64a...", fullCost: "20000.00", governmentFunded: "17000.00",
  studentObligation: "3000.00", treatment: "cost_sharing", financialPolicyVersionId: regular1, feeScheduleVersionId: costs3,
  costSharingAccountId: hanaDebt, source: { subjectType: "StudentTermRegistrationModel", subjectId: hanaSem1 }, status: "posted" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the service may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Taken from the signed-in session, never from the request body, and every query is filtered by it. |
| `studentId` | id of [StudentModel](../Student/README.md) | yes |  | The student. |
| `enrollmentId` | id of [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) | yes |  | The program enrollment. One student can have several. |
| `academicTermId` | id of [AcademicTermModel](../AcademicTerm/README.md) |  |  | The term it belongs to. |
| `category` | text (lowercased) | yes |  | Fee category, such as `tuition`, `meal` or `housing`. |
| `deliveryMode` | `in_kind` \| `cash` |  | `in_kind` | `in_kind` = the service was given. `cash` = paid to the student as an allowance. |
| `periodStart` | date |  |  | First day. |
| `periodEnd` | date |  |  | First day after the period. |
| `periodKey` | text | yes |  | Text that names the service and period, such as `meal:2027-03`. Stops a second record. |
| `quantity` | number |  | `1` | How many units. |
| `unitAmount` | exact decimal | yes |  | Price of one unit. |
| `fullCost` | exact decimal | yes |  | `governmentFunded` + `studentObligation`. The schema checks this. |
| `governmentFunded` | exact decimal | yes |  | Part the government pays. |
| `studentObligation` | exact decimal | yes |  | Part the student owes. |
| `currency` | text (uppercased) |  | `ETB` | Currency code. |
| `treatment` | `pay_now` \| `cost_sharing` \| `government_funded` | yes |  | Rule that was applied. |
| `financialPolicyVersionId` | id of [FinancialPolicyVersionModel](../FinancialPolicyVersion/README.md) | yes |  | Exact policy version used. |
| `feeScheduleVersionId` | id of [FeeScheduleVersionModel](../FeeScheduleVersion/README.md) | yes |  | Exact price list version used. |
| `feeItemId` | id |  |  | The fee inside that price list. No `ref`. |
| `chargeBasis` | text |  |  | Copied from the fee item. |
| `costSharingAccountId` | id of [StudentCostSharingAccountModel](../StudentCostSharingAccount/README.md) |  |  | For `cost_sharing`: the account that carries the debt. |
| `invoiceId` | id of [StudentInvoiceModel](../StudentInvoice/README.md) |  |  | For `pay_now`: the invoice that carries the student's part. |
| `source` | object, see below |  |  | Record that proves the service. |
| `status` | `pending` \| `posted` \| `cancelled` \| `reversed` |  | `posted` | See Lifecycle. |
| `postedAt` | date |  |  | When it was posted. |
| `postedBy` | id of [UserModel](../User/README.md) |  |  | Who posted it. |
| `reversedAt` | date |  |  | When it was reversed. |
| `reversedBy` | id of [UserModel](../User/README.md) |  |  | Who reversed it. |
| `reversalReason` | text |  |  | Why. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `source`

Record that proves the service.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `subjectType` | `StudentTermRegistrationModel` \| `HousingAllocationModel` \| `StudentServiceChoiceModel` |  |  | Kind of record. |
| `subjectId` | id of the model named in `subjectType` |  |  | The record. |

## Lifecycle

| Status | Meaning | Is it a debt? |
| --- | --- | --- |
| `pending` | Meal cash calculated, not paid yet | no |
| `posted` | Final | yes, the `studentObligation` |
| `cancelled` | A pending cost that was stopped | no |
| `reversed` | Undone with an opposite ledger line | no |

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `enrollmentId`, `periodKey` | **Unique**, only when `status` is `pending` or `posted` | One live cost per service and period. This also refuses cafeteria **and** cash for the same month. |
| `tenantId`, `studentId`, `category`, `periodStart` | Lookup | A student's costs by service. |
| `tenantId`, `costSharingAccountId`, `status` | Lookup | Costs behind one debt. |
| `tenantId`, `source.subjectType`, `source.subjectId` | Lookup | Costs of one registration, room or choice. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `studentId` | [StudentModel](../Student/README.md) |
| `enrollmentId` | [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |
| `academicTermId` | [AcademicTermModel](../AcademicTerm/README.md) |
| `financialPolicyVersionId` | [FinancialPolicyVersionModel](../FinancialPolicyVersion/README.md) |
| `feeScheduleVersionId` | [FeeScheduleVersionModel](../FeeScheduleVersion/README.md) |
| `costSharingAccountId` | [StudentCostSharingAccountModel](../StudentCostSharingAccount/README.md) |
| `invoiceId` | [StudentInvoiceModel](../StudentInvoice/README.md) |
| `source.subjectId` | [StudentTermRegistrationModel](../StudentTermRegistration/README.md) or [HousingAllocationModel](../HousingAllocation/README.md) or [StudentServiceChoiceModel](../StudentServiceChoice/README.md) |
| `postedBy` | [UserModel](../User/README.md) |
| `reversedBy` | [UserModel](../User/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [StudentInvoiceModel](../StudentInvoice/README.md) | `source.subjectId` |
| [StudentAccountTransactionModel](../StudentAccountTransaction/README.md) | `serviceCostId` |
| [StudentAllowancePaymentModel](../StudentAllowancePayment/README.md) | `serviceCostId` |

## Rules the schema does not enforce

The services in `services/Finance/` check these. Code that writes to the collection directly must check them too.

- A posted cost with a `studentObligation` has a matching ledger line.
- Amounts are calculated from the published price list and policy, never taken from a request.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 14 financial policies and cost sharing](../designs/BATCH_14_FINANCIAL_POLICIES_AND_COST_SHARING.md)
