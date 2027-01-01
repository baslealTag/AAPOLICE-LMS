# StudentInvoiceModel

One bill to a student or applicant: what is charged, discounts, dates and what is still to pay. Once issued it is not changed.

## Who uses it and when

- **The billing service** creates it after registration, a document request, a housing place and so on.
- **The student** pays it.
- **Finance** issues, voids and follows up.

## Example

```js
{ invoiceNumber: "INV-2026-00412", personId: abebe, studentId: abebeStudent, feeScheduleVersionId: evening2026v1,
  source: { subjectType: "StudentTermRegistrationModel", subjectId: abebeS1 },
  lines: [ { category: "tuition", quantity: 18, unitAmount: "450.00", amount: "8100.00" },
           { category: "registration", quantity: 1, unitAmount: "200.00", amount: "200.00" } ],
  discounts: [ { type: "scholarship", amount: "2000.00" } ],
  totals: { subtotal: "8300.00", discount: "2000.00", total: "6300.00", paid: "3000.00", balance: "3300.00" },
  dueAt: "2026-10-30", status: "partially_paid" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `invoiceNumber` | text |  |  | Number people use. Given by the system. Its look is set in [RecordNumberFormatModel](../RecordNumberFormat/README.md). |
| `personId` | id of [PersonModel](../Person/README.md) | yes |  | The person billed. Should always be filled in. |
| `studentId` | id of [StudentModel](../Student/README.md) |  |  | The student. Empty while the person is only an applicant. |
| `enrollmentId` | id of [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |  |  | The program. |
| `academicTermId` | id of [AcademicTermModel](../AcademicTerm/README.md) |  |  | The term. |
| `sponsorId` | id of [SponsorModel](../Sponsor/README.md) |  |  | Empty = the student owes it. Set = this sponsor owes it, for this student. |
| `splitFromInvoiceId` | id of [StudentInvoiceModel](../StudentInvoice/README.md) |  |  | On a sponsor's invoice: the student's own invoice. |
| `feeScheduleVersionId` | id of [FeeScheduleVersionModel](../FeeScheduleVersion/README.md) | yes |  | Exact price list used. |
| `financialPolicyVersionId` | id of [FinancialPolicyVersionModel](../FinancialPolicyVersion/README.md) |  |  | Exact financial policy used. Empty when no policy took part. |
| `source` | object, see below |  |  | The record being billed. |
| `idempotencyKey` | text |  |  | Key that stops the same thing from being billed twice. |
| `currency` | text (uppercased) |  | `ETB` | Currency code. |
| `lines[]` | list of objects, see below |  |  | What is charged. |
| `discounts[]` | list of objects, see below |  |  | What reduces the bill. |
| `totals` | object, see below |  |  | Calculated by the system. |
| `installments[]` | list of objects, see below |  |  | Parts with real dates. |
| `issuedAt` | date |  |  | When it was issued. |
| `issuedBy` | id of [UserModel](../User/README.md) |  |  | Who issued it. |
| `dueAt` | date |  |  | Last day to pay everything. |
| `status` | `draft` \| `issued` \| `partially_paid` \| `paid` \| `voided` |  | `draft` | See Lifecycle. |
| `voidedAt` | date |  |  | When it was made invalid. |
| `voidedBy` | id of [UserModel](../User/README.md) |  |  | Who did it. |
| `voidReason` | Amharic + English text |  |  | Why. |
| `replacesInvoiceId` | id of [StudentInvoiceModel](../StudentInvoice/README.md) |  |  | The voided invoice this one replaces. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `source`

The record being billed.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `subjectType` | `AdmissionApplicationModel` \| `InitialStudentRegistrationModel` \| `StudentTermRegistrationModel` \| `DocumentIssuanceRequestModel` \| `GraduationApplicationModel` \| `HousingAllocationModel` \| `StudentServiceRequestModel` \| `StudentServiceCostModel` \| `StudentInvoiceModel` |  |  | Name of its model. |
| `subjectId` | id of the model named in `source.subjectType` |  |  | Its id. |

### `lines[]`

What is charged. Each has an `_id`.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `feeItemId` | id (no `ref`) | sometimes |  | The price, an item in the price list's `items[]`. Required, except on a late-fee invoice. |
| `category` | text (lowercased) |  |  | Kind of fee, copied. |
| `chargeBasis` | text |  |  | Copied from the fee item, such as `per_term`. |
| `description` | Amharic + English text |  |  | Text on the invoice. |
| `studentCourseRegistrationId` | id of [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) |  |  | The course, for tuition charged by course or credit. |
| `quantity` | number |  | `1` | Credits, months, copies … |
| `unitAmount` | exact decimal |  |  | Price of one. |
| `amount` | exact decimal |  |  | `quantity` × `unitAmount`. |

### `discounts[]`

What reduces the bill.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `type` | `scholarship` \| `waiver` \| `sponsorship` \| `other` |  |  | Kind of discount. |
| `description` | Amharic + English text |  |  | Text on the invoice. |
| `sponsorName` | text |  |  | Sponsor, if any. |
| `sponsorshipId` | id of [StudentSponsorshipModel](../StudentSponsorship/README.md) |  |  | The promise behind a sponsor's part. |
| `amount` | exact decimal |  |  | Amount taken off. 0 or more. |
| `approvedBy` | id of [UserModel](../User/README.md) |  |  | Who allowed it. |
| `workflowInstanceId` | id of [WorkflowInstanceModel](../WorkflowInstance/README.md) |  |  | Its approval. |

### `totals`

Calculated by the system. Never accept these from a browser.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `subtotal` | exact decimal |  | `0` | Sum of the lines. |
| `discount` | exact decimal |  | `0` | Sum of the discounts. 0 or more. |
| `total` | exact decimal |  | `0` | `subtotal` − `discount`. |
| `paid` | exact decimal |  | `0` | Confirmed payments given to this invoice. |
| `balance` | exact decimal |  | `0` | `total` − `paid`. |

### `installments[]`

Parts with real dates. Empty means one payment by `dueAt`.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `sequence` | number |  |  | 1st, 2nd … |
| `amount` | exact decimal |  |  | Amount of this part. |
| `dueAt` | date |  |  | Its deadline. |

## Lifecycle

| Status | Meaning |
| --- | --- |
| `draft` | Can still be changed |
| `issued` | Sent; nothing paid yet |
| `partially_paid` | Part of it paid |
| `paid` | Balance is 0 |
| `voided` | Invalid; never deleted |

A wrong invoice is voided and a new one created with `replacesInvoiceId`.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `invoiceNumber` | **Unique**, only when `invoiceNumber` is set | Numbers do not repeat. |
| `tenantId`, `idempotencyKey` | **Unique**, only when `idempotencyKey` is set | The same thing is billed once. |
| `tenantId`, `studentId`, `status`, `issuedAt` | Lookup | A student's invoices, newest first. |
| `tenantId`, `personId`, `status` | Lookup | A person's invoices, applicants included. |
| `tenantId`, `sponsorId`, `status` | Lookup | A sponsor's invoices. |
| `tenantId`, `splitFromInvoiceId` | Lookup | The sponsors' parts of a student's invoice. |
| `tenantId`, `academicTermId`, `status` | Lookup | Invoices of a term. |
| `tenantId`, `status`, `dueAt` | Lookup | Finds overdue invoices. |
| `tenantId`, `source.subjectType`, `source.subjectId` | Lookup | The invoices for one record. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `personId` | [PersonModel](../Person/README.md) |
| `studentId` | [StudentModel](../Student/README.md) |
| `enrollmentId` | [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |
| `academicTermId` | [AcademicTermModel](../AcademicTerm/README.md) |
| `feeScheduleVersionId` | [FeeScheduleVersionModel](../FeeScheduleVersion/README.md) |
| `lines[].studentCourseRegistrationId` | [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) |
| `discounts[].approvedBy` | [UserModel](../User/README.md) |
| `discounts[].workflowInstanceId` | [WorkflowInstanceModel](../WorkflowInstance/README.md) |
| `issuedBy` | [UserModel](../User/README.md) |
| `voidedBy` | [UserModel](../User/README.md) |
| `replacesInvoiceId` | [StudentInvoiceModel](../StudentInvoice/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |
| `financialPolicyVersionId` | [FinancialPolicyVersionModel](../FinancialPolicyVersion/README.md) |
| `sponsorId` | [SponsorModel](../Sponsor/README.md) |
| `splitFromInvoiceId` | [StudentInvoiceModel](../StudentInvoice/README.md) |
| `discounts[].sponsorshipId` | [StudentSponsorshipModel](../StudentSponsorship/README.md) |

**Ids without a `ref`** (`populate` does not work on these; the field tables say what each one identifies): `lines[].feeItemId`.

**Pointed to by**

| Model | Field |
| --- | --- |
| [DocumentIssuanceRequestModel](../DocumentIssuanceRequest/README.md) | `invoiceId` |
| [StudentInvoiceModel](../StudentInvoice/README.md) | `replacesInvoiceId` |
| [PaymentModel](../Payment/README.md) | `allocations[].invoiceId` |
| [StudentAccountTransactionModel](../StudentAccountTransaction/README.md) | `invoiceId` |
| [StudentServiceCostModel](../StudentServiceCost/README.md) | `invoiceId` |
| [StudentInvoiceModel](../StudentInvoice/README.md) | `splitFromInvoiceId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Lines and amounts do not change after issuing.
- The replacement needs a **new** `idempotencyKey`, or the unique index refuses it.
- When an applicant becomes a student, fill in `studentId`.
- Issuing also adds lines to StudentAccountTransaction.

## See also

- [Batch 14 financial policies and cost sharing](../designs/BATCH_14_FINANCIAL_POLICIES_AND_COST_SHARING.md)
- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 12 fees and payments](../designs/BATCH_12_FEES_AND_PAYMENTS.md)
