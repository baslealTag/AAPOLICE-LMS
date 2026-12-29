# FeeScheduleVersionModel

One version of a price list: tuition, registration, housing, documents and other fees, with rules for installments, late fees and refunds.

## Who uses it and when

- **Finance** prepares it; management approves it.
- **The invoice service** calculates bills from it.

## Example

```js
{ code: "evening_bsc", version: 1, name: { en: "Evening BSc 2026", am: "የማታ ቢኤስሲ 2026" }, currency: "ETB",
  items: [ { name: { en: "Tuition", am: "የትምህርት ክፍያ" }, category: "tuition", chargeBasis: "per_credit", amount: "450.00" },
           { name: { en: "Registration", am: "ምዝገባ" }, category: "registration", chargeBasis: "per_term", amount: "200.00" } ],
  installmentPlan: [ { sequence: 1, percent: 50, dueDaysAfterIssue: 14 }, { sequence: 2, percent: 50, dueDaysAfterIssue: 60 } ],
  status: "published" }
```
A student with 18 credits pays 18 × 450.00 + 200.00 = 8300.00 birr.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `code` | text (lowercased) | yes |  | Short name of the price list, the same for all its versions. Stored in lowercase. |
| `version` | number |  | `1` | Version number, starting at 1. |
| `name` | Amharic + English text | yes |  | Name. |
| `description` | Amharic + English text |  |  | Notes. |
| `organizationUnitId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Unit it belongs to. Empty means the whole institution. |
| `academicYearId` | id of [AcademicYearModel](../AcademicYear/README.md) |  |  | Year it is for. Empty means every year, such as document fees. |
| `programIds[]` | list of: id of [ProgramModel](../Program/README.md) |  |  | Only these programs. Empty means all. |
| `academicLevelIds[]` | list of: id of [AcademicLevelModel](../AcademicLevel/README.md) |  |  | Only these levels. Empty means all. |
| `studyModeIds[]` | list of: id of [StudyModeModel](../StudyMode/README.md) |  |  | Only these study modes. Empty means all. |
| `cohortIds[]` | list of: id of [CohortModel](../Cohort/README.md) |  |  | Only these intakes. Empty means all. |
| `campusIds[]` | list of: id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Only these campuses. Empty means all. |
| `currency` | text (uppercased) |  | `ETB` | Currency code, stored in capitals. |
| `items[]` | list of objects, see below |  |  | The prices. |
| `installmentPlan[]` | list of objects, see below |  |  | How the bill can be split. |
| `lateFee` | object, see below |  |  | Fee for paying late. |
| `refundRules[]` | list of objects, see below |  |  | How much is paid back after a withdrawal. |
| `validFrom` | date |  |  | Used for new invoices from this time. |
| `validUntil` | date |  |  | Not used for new invoices from this time. |
| `approvalWorkflowDefinitionId` | id of [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |  |  | Approval route used. |
| `approvalWorkflowInstanceId` | id of [WorkflowInstanceModel](../WorkflowInstance/README.md) |  |  | The running approval. |
| `previousVersionId` | id of [FeeScheduleVersionModel](../FeeScheduleVersion/README.md) | sometimes |  | The version before. Required when `version` is above 1, and refused on version 1. |
| `status` | `draft` \| `pending_approval` \| `published` \| `retired` \| `rejected` |  | `draft` | See Lifecycle. |
| `publishedAt` | date |  |  | When it was published. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `items[]`

The prices. Each has an `_id` that invoice lines store.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `name` | Amharic + English text | yes |  | Name on the invoice. |
| `category` | `tuition` \| `registration` \| `laboratory` \| `examination` \| `housing` \| `meal` \| `meal_allowance` \| `document` \| `graduation` \| `penalty` \| `deposit` \| `other` | yes |  | Kind of fee. |
| `chargeBasis` | `per_credit` \| `per_course` \| `per_term` \| `per_year` \| `per_month` \| `per_request` \| `one_time` | yes |  | What one `amount` pays for. |
| `amount` | exact decimal | yes |  | Price of one unit. 0 or more; 0 means free. |
| `repeatAmount` | exact decimal |  |  | Price for a repeated course. Empty means the same as `amount`. 0 or more. |
| `documentType` | text (lowercased) |  |  | Only for document fees: which document. |
| `roomType` | `single` \| `double` \| `shared` \| `apartment` \| `other` |  |  | Only for housing fees: which kind of room. Empty means any. |
| `mandatory` | `yes` \| `no` |  | `yes` | Whether everybody pays it. |
| `refundable` | `yes` \| `no` |  | `no` | Whether refund rules apply to it. |

### `installmentPlan[]`

How the bill can be split. Empty means pay all at once.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `sequence` | number | yes |  | 1st, 2nd … part. 1 or more. |
| `percent` | number | yes |  | Share of the total, 0 to 100. All together must make 100. |
| `dueDaysAfterIssue` | number | yes |  | Days after the invoice date. 0 or more. |

### `lateFee`

Fee for paying late.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `mode` | `none` \| `fixed` \| `percent` |  | `none` | No fee, a fixed amount, or a percentage. |
| `amount` | exact decimal |  |  | Amount, for `fixed`. 0 or more. |
| `percent` | number |  |  | Percentage of the overdue amount, for `percent`. 0 or more. |
| `graceDays` | number |  | `0` | Extra days before the fee is charged. 0 or more. |

### `refundRules[]`

How much is paid back after a withdrawal.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `withdrawnWithinDays` | number | yes |  | Withdrawal within this many days from the term start. 0 or more. |
| `refundPercent` | number | yes |  | Percentage paid back. 0 to 100. |

## Lifecycle

`draft` → `pending_approval` → `published` → `retired`, or `rejected`. A published version is never edited. New prices are a new version; old invoices keep pointing to the old one.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `code`, `version` | **Unique** | A version number is used once per price list. |
| `tenantId`, `academicYearId`, `status`, `validFrom` | Lookup | Published prices of a year, newest first. |
| `tenantId`, `programIds`, `status` | Lookup | Prices for a program. |
| `tenantId`, `academicLevelIds`, `status` | Lookup | Prices for a level. |
| `tenantId`, `studyModeIds`, `status` | Lookup | Prices for a study mode. |
| `tenantId`, `cohortIds`, `status` | Lookup | Prices for an intake. |
| `tenantId`, `campusIds`, `status` | Lookup | Prices for a campus. |
| `tenantId`, `approvalWorkflowInstanceId` | **Unique**, only when `approvalWorkflowInstanceId` is set | One approval belongs to one version. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `organizationUnitId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `academicYearId` | [AcademicYearModel](../AcademicYear/README.md) |
| `programIds[]` | [ProgramModel](../Program/README.md) |
| `academicLevelIds[]` | [AcademicLevelModel](../AcademicLevel/README.md) |
| `studyModeIds[]` | [StudyModeModel](../StudyMode/README.md) |
| `cohortIds[]` | [CohortModel](../Cohort/README.md) |
| `campusIds[]` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `approvalWorkflowDefinitionId` | [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |
| `approvalWorkflowInstanceId` | [WorkflowInstanceModel](../WorkflowInstance/README.md) |
| `previousVersionId` | [FeeScheduleVersionModel](../FeeScheduleVersion/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [FeeScheduleVersionModel](../FeeScheduleVersion/README.md) | `previousVersionId` |
| [StudentInvoiceModel](../StudentInvoice/README.md) | `feeScheduleVersionId` |
| [StudentServiceCostModel](../StudentServiceCost/README.md) | `feeScheduleVersionId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Installment percentages must add up to 100. The schema does not check.
- `previousVersionId` must be the version just before, with the same `code`.
- If several published lists fit one student, the service must choose by a fixed rule. The schema does not define one.

## See also

- [Batch 14 financial policies and cost sharing](../designs/BATCH_14_FINANCIAL_POLICIES_AND_COST_SHARING.md)
- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 12 fees and payments](../designs/BATCH_12_FEES_AND_PAYMENTS.md)
