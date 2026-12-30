# FinancialPolicyVersionModel

One version of a tenant's money rules: how each cost is treated, when a debt stops a registration, and which certificate a graduate with a debt receives. Prices are not here; they are in [FeeScheduleVersion](../FeeScheduleVersion/README.md).

## Who uses it and when

- **Finance** drafts it and an authorized person publishes it.
- **Term registration** reads it to charge the student and to confirm or block.
- **The monthly service run** reads it for meals and dormitory.
- **Certificates** read it to choose the temporary or the final one.

## Example

```js
{ code: "regular_cost_sharing", version: 1, status: "published", validFrom: "2026-09-01", legalBasis: "Regulation 154/2008",
  studyModeIds: [regular], feeScheduleCode: "regular_costs",
  chargeRules: [ { category: "tuition", treatment: "cost_sharing", studentSharePercent: 15 },
                 { category: "meal", treatment: "cost_sharing" }, { category: "housing", treatment: "cost_sharing" } ],
  serviceRules: { mealAllowance: "yes", mealAllowanceRecoverable: "yes" },
  registrationRules: { sponsorship: "approved_agreement", priorBalance: "ignore", currentTermPayment: "not_required" },
  certificateRules: { payableDebt: "block", costSharingDebt: "temporary_certificate" } }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the service may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Taken from the signed-in session, never from the request body, and every query is filtered by it. |
| `code` | text (lowercased) | yes |  | Family code. Every version of the same policy has it. |
| `version` | number |  | `1` | 1, 2, 3 and so on. Given by the system. |
| `name` | Amharic + English text | yes |  | Name shown to staff. |
| `description` | Amharic + English text |  |  | Longer explanation. |
| `academicYearIds[]` | list of: id of [AcademicYearModel](../AcademicYear/README.md) |  |  | Only these academic years. Empty = all. |
| `programIds[]` | list of: id of [ProgramModel](../Program/README.md) |  |  | Only these programs. Empty = all. |
| `academicLevelIds[]` | list of: id of [AcademicLevelModel](../AcademicLevel/README.md) |  |  | Only these levels. Empty = all. |
| `studyModeIds[]` | list of: id of [StudyModeModel](../StudyMode/README.md) |  |  | Only these study modes, such as evening. Empty = all. |
| `cohortIds[]` | list of: id of [CohortModel](../Cohort/README.md) |  |  | Only these cohorts. Empty = all. |
| `campusIds[]` | list of: id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Only these campuses. Empty = all. |
| `assignmentMode` | `automatic` \| `assigned_only` |  | `automatic` | `automatic` = may be found by its scope. `assigned_only` = used only by enrollments whose `financialPolicyCode` names it. |
| `feeScheduleCode` | text (lowercased) |  |  | Price list family to use. Empty = found by the price list's own scope. |
| `chargeRules[]` | list of objects, see below |  |  | How each fee category is treated. A category without a rule is `pay_now` at 100 percent. |
| `serviceRules` | object, see below |  |  | Meals and the monthly cash allowance. |
| `registrationRules` | object, see below |  |  | When a term registration may be confirmed. |
| `debtRules` | object, see below |  |  | Which unpaid invoices count against a student, for registration and certificates. |
| `repaymentRules` | object, see below |  |  | When a cost-sharing debt must be repaid. |
| `certificateRules` | object, see below |  |  | What a graduate with a debt receives. |
| `changeRules` | object, see below |  |  | How a student may leave this policy for another one. |
| `legalBasis` | text |  |  | Regulation or senate decision behind the rules. Needed to publish. |
| `validFrom` | date |  |  | First day it applies. Needed to publish. |
| `validUntil` | date |  |  | First day it no longer applies. Empty = no end. |
| `previousVersionId` | id of [FinancialPolicyVersionModel](../FinancialPolicyVersion/README.md) |  |  | The version this one was copied from. |
| `status` | `draft` \| `published` \| `retired` |  | `draft` | See Lifecycle. |
| `publishedAt` | date |  |  | When it was published. |
| `publishedBy` | id of [UserModel](../User/README.md) |  |  | Who published it. |
| `retiredAt` | date |  |  | When it was retired. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `chargeRules[]`

How each fee category is treated. A category without a rule is `pay_now` at 100 percent.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `category` | `tuition` \| `registration` \| `laboratory` \| `examination` \| `housing` \| `meal` \| `document` \| `graduation` \| `penalty` \| `deposit` \| `other` | yes |  | Fee category, as in the price list. |
| `treatment` | `pay_now` \| `cost_sharing` \| `government_funded` | yes |  | `pay_now` = invoice. `cost_sharing` = the student's part is a debt repaid later. `government_funded` = tracked, never owed. |
| `studentSharePercent` | number |  | `100` | The student's part of the full cost. The rest is recorded as government funded. |
| `loadBands[]` | list of objects, see below |  |  | Optional: a smaller share for a small credit load. The band with the highest `minimumCredits` reached applies. |

### `chargeRules.loadBands[]`

Optional: a smaller share for a small credit load. The band with the highest `minimumCredits` reached applies.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `minimumCredits` | number | yes |  | Credits from which this band applies. |
| `percentOfShare` | number | yes |  | Percent of `studentSharePercent` to use. |

### `serviceRules`

Meals and the monthly cash allowance.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `mealAllowance` | `yes` \| `no` |  | `no` | May a student be nonCafe, taking cash instead of meals? |
| `mealAllowanceRecoverable` | `yes` \| `no` |  |  | Does that cash also count toward the student's debt? Needed to publish when `mealAllowance` is `yes`. |
| `defaultMealChoice` | `in_kind` \| `not_used` |  | `in_kind` | Used when the student has made no choice. |
| `partialMonth` | `full_month` \| `daily` |  | `daily` | First and last month of a term: full price, or by days in the term. |

### `registrationRules`

When a term registration may be confirmed.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `sponsorship` | `not_required` \| `approved_agreement` |  | `not_required` | `approved_agreement` = the student needs an approved cost-sharing agreement. |
| `priorBalance` | `ignore` \| `overdue_only` \| `previous_terms` |  | `previous_terms` | `previous_terms` = any unpaid balance of an earlier term blocks. `overdue_only` = only amounts past their date. `ignore` = never. |
| `toleratedBalance` | exact decimal |  | `0` | An earlier balance at or below this does not block. |
| `currentTermPayment` | `not_required` \| `minimum_percent` \| `first_installment` \| `full` |  | `not_required` | What must be paid of the new term first. |
| `currentTermMinimumPercent` | number |  |  | The percent, for `minimum_percent` only. |
| `paymentDueDays` | number |  | `30` | Days to pay when the price list has no installment plan. |
| `waiverAllowed` | `yes` \| `no` |  | `no` | May authorized staff confirm a blocked student, with a reason? |

### `debtRules`

Which unpaid invoices count against a student, for registration and certificates.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `scope` | `student` \| `enrollment` |  | `student` | `student` = invoices of all the student's programs. `enrollment` = only of the same program. |
| `sponsorInvoices` | `ignore` \| `count` |  | `ignore` | `ignore` = a sponsor that pays late does not block the student. `count` = it does. |

### `repaymentRules`

When a cost-sharing debt must be repaid.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `requiredDuringStudy` | `yes` \| `no` |  | `no` | `yes` = an unpaid cost-sharing balance blocks the next registration. |
| `graceMonths` | number |  | `0` | Months between leaving study and the date repayment is due. |

### `certificateRules`

What a graduate with a debt receives.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `payableDebt` | `block` \| `temporary_certificate` \| `ignore` |  | `block` | Rule for unpaid invoices. `block` = no certificate. `temporary_certificate` = only a temporary one. `ignore` = the debt does not matter. |
| `costSharingDebt` | `block` \| `temporary_certificate` \| `ignore` |  | `block` | The same, for the cost-sharing debt. |
| `officialTranscript` | `allow` \| `requires_settlement` |  | `allow` | `requires_settlement` = no official transcript while a debt is open that is not `ignore` above. A student copy is always allowed. |
| `temporaryValidityMonths` | number |  |  | Empty = the temporary certificate does not expire. |

### `changeRules`

How a student may leave this policy for another one. The rules are written once here, for everyone. Each request is a [FinancialPolicyChangeRequest](../FinancialPolicyChangeRequest/README.md).

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `allowedAt` | `not_allowed` \| `new_term` \| `new_year` |  | `new_term` | `new_term` = from the start of any term. `new_year` = only from the first term of an academic year. |
| `allowedPolicyCodes[]` | list of: text (lowercased) |  |  | Policy families the student may move to. Empty = any that fits the student. |
| `requestDaysBefore` | number |  |  | Ask at least this many days before the term starts. Empty = no last day; the term must only be uncharged. |
| `approval` | `standard` \| `senior` |  | `standard` | `standard` = staff with `manage_cost_sharing` approve. `senior` = only staff who also have `approve_senior_policy_changes`. |
| `exceptionAllowed` | `yes` \| `no` |  | `no` | May a student ask for something outside these rules? Such a request always needs the senior approval. |
| `openDebt` | `keep_as_debt` \| `pay_first` |  | `keep_as_debt` | The cost-sharing debt of a student who leaves for normal payment. `keep_as_debt` = repaid after study. `pay_first` = no term under the new policy is confirmed while any of it is open. |

## Lifecycle

| Status | Meaning | Can it be edited? |
| --- | --- | --- |
| `draft` | Being written | yes |
| `published` | In use from `validFrom` | no; create a new version |
| `retired` | No longer chosen for new decisions | no |

Terms that were already charged keep the version they were charged with.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `code`, `version` | **Unique** | Version numbers do not repeat inside a family. |
| `tenantId`, `status`, `validFrom` | Lookup | Published policies, newest first. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | One imported record is saved once. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `academicYearIds[]` | [AcademicYearModel](../AcademicYear/README.md) |
| `programIds[]` | [ProgramModel](../Program/README.md) |
| `academicLevelIds[]` | [AcademicLevelModel](../AcademicLevel/README.md) |
| `studyModeIds[]` | [StudyModeModel](../StudyMode/README.md) |
| `cohortIds[]` | [CohortModel](../Cohort/README.md) |
| `campusIds[]` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `previousVersionId` | [FinancialPolicyVersionModel](../FinancialPolicyVersion/README.md) |
| `publishedBy` | [UserModel](../User/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [StudentTermRegistrationModel](../StudentTermRegistration/README.md) | `financialCheck.financialPolicyVersionId` |
| [StudentInvoiceModel](../StudentInvoice/README.md) | `financialPolicyVersionId` |
| [FinancialPolicyVersionModel](../FinancialPolicyVersion/README.md) | `previousVersionId` |
| [StudentCostSharingAccountModel](../StudentCostSharingAccount/README.md) | `financialPolicyVersionId` |
| [StudentServiceCostModel](../StudentServiceCost/README.md) | `financialPolicyVersionId` |
| [CertificateDecisionModel](../CertificateDecision/README.md) | `financialPolicyVersionId` |

## Rules the schema does not enforce

The services in `services/Finance/` check these. Code that writes to the collection directly must check them too.

- A published version is never edited.
- To publish: `validFrom`, `legalBasis`, one rule per category, and `mealAllowanceRecoverable` when `mealAllowance` is `yes`.
- Ids in the scope lists belong to the same tenant.
- When two automatic families fit a student equally well, the service answers with an error and does not guess.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 14 financial policies and cost sharing](../designs/BATCH_14_FINANCIAL_POLICIES_AND_COST_SHARING.md)
