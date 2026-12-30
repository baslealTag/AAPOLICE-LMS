# FinancialPolicyChangeRequestModel

One student's request to move to another fee program, such as from cost sharing to normal payment. When it is approved, it is also the record of the move: billing reads it to know which policy applies in each term.

The rules for such a move are not here. They belong to the organization and are written once, in `changeRules` of the [financial policy](../FinancialPolicyVersion/README.md) the student is leaving.

## Who uses it and when

- **Finance staff** enter it for the student.
- **An authorized person** approves or rejects it. An exception needs a higher approver.
- **Registration, billing, meals and certificates** read the approved ones to find the student's policy.

## Example

```js
{ studentId: hana, enrollmentId: hanaCivil, fromPolicyCode: "regular_cost_sharing", toPolicyCode: "normal",
  academicTermId: semester2, effectiveFrom: "2027-02-15", reason: "Employer pays from now on",
  exception: "no", brokenRules: [], openDebt: "keep_as_debt", status: "approved" }
```
Semester 1 stays under cost sharing, and its debt is repaid after study. Semester 2 is billed normally.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the service may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Taken from the signed-in session, never from the request body, and every query is filtered by it. |
| `studentId` | id of [StudentModel](../Student/README.md) | yes |  | The student. |
| `enrollmentId` | id of [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) | yes |  | The program enrollment. One student can have several. |
| `fromPolicyCode` | text (lowercased) |  |  | Policy family before the change. Given by the system. |
| `toPolicyCode` | text (lowercased) | yes |  | Policy family after the change. |
| `academicTermId` | id of [AcademicTermModel](../AcademicTerm/README.md) | yes |  | First term under the new policy. |
| `effectiveFrom` | date | yes |  | First day of that term. Given by the system. |
| `reason` | text | yes |  | Why the student wants it. |
| `exception` | `yes` \| `no` |  | `no` | `yes` = outside the organization's rules, so it needs a higher approver. Given by the system. |
| `brokenRules[]` | list of: `change_not_allowed` \| `target_not_allowed` \| `only_at_new_year` \| `too_late` \| `different_open_debt` |  |  | Which rules an exception does not follow. Given by the system. |
| `openDebt` | `keep_as_debt` \| `pay_first` |  |  | What happens to the old cost-sharing debt. Copied from the policy on approval. |
| `status` | `submitted` \| `approved` \| `rejected` \| `cancelled` |  | `submitted` | See Lifecycle. |
| `requestedAt` | date |  | now | When it was asked for. Compared with `requestDaysBefore`. |
| `requestedBy` | id of [UserModel](../User/README.md) |  |  | Who entered it. |
| `decidedAt` | date |  |  | When it was approved, rejected or cancelled. |
| `decidedBy` | id of [UserModel](../User/README.md) |  |  | Who did that. |
| `decisionNote` | text |  |  | Remark or reason. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Lifecycle

| Status | Meaning |
| --- | --- |
| `submitted` | Waiting for a decision |
| `approved` | In force from `effectiveFrom` |
| `rejected` | Refused |
| `cancelled` | Withdrawn. An approved one can be cancelled only until its term is charged |

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `enrollmentId` | **Unique**, only when `status` is `submitted` | One open request at a time. |
| `tenantId`, `enrollmentId`, `academicTermId` | **Unique**, only when `status` is `approved` | One approved change can start with a term. |
| `tenantId`, `enrollmentId`, `status`, `effectiveFrom` | Lookup | The policy in force on a day. |
| `tenantId`, `status`, `createdAt` | Lookup | Requests waiting for a decision. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | One imported record is saved once. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `studentId` | [StudentModel](../Student/README.md) |
| `enrollmentId` | [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |
| `academicTermId` | [AcademicTermModel](../AcademicTerm/README.md) |
| `requestedBy` | [UserModel](../User/README.md) |
| `decidedBy` | [UserModel](../User/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

No other model points to this one.

## Rules the schema does not enforce

The services in `services/Finance/` check these. Code that writes to the collection directly must check them too.

- The request follows `changeRules` of the policy being left, or is an exception that this policy allows.
- The new policy is published and fits the student.
- Nothing is charged or registered from the chosen term on. An exception cannot pass this check.
- All checks run again when it is approved.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 14 financial policies and cost sharing](../designs/BATCH_14_FINANCIAL_POLICIES_AND_COST_SHARING.md)
