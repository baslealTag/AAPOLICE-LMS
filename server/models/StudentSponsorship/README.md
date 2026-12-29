# StudentSponsorshipModel

One sponsor's promise to pay part of one enrollment's fees, for chosen semesters, years or dates. A sponsor with 50 students has 50 records, made with one request.

## Who uses it and when

- **Finance** enters the sponsor's letter for one or many students.
- **An authorized person** approves it.
- **Invoicing** splits each bill between the student and the sponsors.

## Example

```js
{ sponsorId: police, studentId: abebe, enrollmentId: abebeEvening, periodType: "years", academicYearIds: [y2026],
  coverage: [ { category: "tuition", percent: 75 }, { category: "registration", percent: 100 } ],
  maximumAmount: "30000.00", maximumPer: "year", billing: "invoice_sponsor", status: "approved" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the service may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Taken from the signed-in session, never from the request body, and every query is filtered by it. |
| `sponsorId` | id of [SponsorModel](../Sponsor/README.md) | yes |  | The sponsor. |
| `studentId` | id of [StudentModel](../Student/README.md) | yes |  | The student. |
| `enrollmentId` | id of [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) | yes |  | The program enrollment. One student can have several. |
| `coverage[]` | list of objects, see below |  |  | What is paid. A category that is not listed stays with the student. |
| `coverRepeatedCourses` | `yes` \| `no` |  | `no` | Does it also pay for a course taken again? |
| `maximumAmount` | exact decimal |  |  | Most it pays for this student. Empty = no limit. |
| `maximumPer` | `term` \| `year` \| `total` |  | `term` | The limit is for one term, one academic year, or altogether. |
| `currency` | text (uppercased) |  | `ETB` | Currency code. |
| `billing` | `invoice_sponsor` \| `discount_only` |  | `invoice_sponsor` | `invoice_sponsor` = the sponsor gets its own invoice. `discount_only` = nobody pays it, as with the institution's own scholarship. |
| `paymentDueDays` | number |  | `30` | Days the sponsor has to pay. |
| `periodType` | `terms` \| `years` \| `dates` | yes |  | How the period is chosen: `terms`, `years` or `dates`. |
| `academicTermIds[]` | list of: id of [AcademicTermModel](../AcademicTerm/README.md) |  |  | For `terms`: the semesters. |
| `academicYearIds[]` | list of: id of [AcademicYearModel](../AcademicYear/README.md) |  |  | For `years`: every term of these years. |
| `validFrom` | date |  |  | For `dates`: terms that start on or after this day. |
| `validUntil` | date |  |  | For `dates`: terms that start before this day. Empty = no end. |
| `endedFrom` | date |  |  | Stopped early: terms that start on or after this are not covered. |
| `idempotencyKey` | text |  |  | Stops the same request from being saved twice. |
| `referenceNumber` | text |  |  | Number of the sponsor's letter. |
| `documentPath` | text |  |  | Path of the private file. |
| `status` | `submitted` \| `approved` \| `rejected` |  | `submitted` | See Lifecycle. |
| `decidedAt` | date |  |  | When it was decided. |
| `decidedBy` | id of [UserModel](../User/README.md) |  |  | Who decided. |
| `decisionNote` | text |  |  | Remark. |
| `endedBy` | id of [UserModel](../User/README.md) |  |  | Who stopped it. |
| `endReason` | text |  |  | Why it was stopped. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `coverage[]`

What is paid. A category that is not listed stays with the student.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `category` | text (lowercased) | yes |  | Fee category, such as `tuition`. |
| `percent` | number | yes |  | Above 0, up to 100. Taken from the student's part, after government funding. |

## Lifecycle

| Status | Meaning |
| --- | --- |
| `submitted` | Waiting for a decision |
| `approved` | Used for every covered term |
| `rejected` | Refused |

Ending an approved one keeps the status and fills `endedFrom`.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `idempotencyKey` | **Unique**, only when `idempotencyKey` is set | One request is saved once. |
| `tenantId`, `sponsorId`, `status` | Lookup | A sponsor's students. |
| `tenantId`, `enrollmentId`, `status` | Lookup | Sponsorships of an enrollment. |
| `tenantId`, `studentId` | Lookup | Sponsorships of a student. |
| `tenantId`, `status`, `createdAt` | Lookup | Sponsorships waiting for a decision. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | One imported record is saved once. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `sponsorId` | [SponsorModel](../Sponsor/README.md) |
| `studentId` | [StudentModel](../Student/README.md) |
| `enrollmentId` | [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |
| `academicTermIds[]` | [AcademicTermModel](../AcademicTerm/README.md) |
| `academicYearIds[]` | [AcademicYearModel](../AcademicYear/README.md) |
| `decidedBy` | [UserModel](../User/README.md) |
| `endedBy` | [UserModel](../User/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [StudentInvoiceModel](../StudentInvoice/README.md) | `discounts[].sponsorshipId` |

## Rules the schema does not enforce

The services in `services/Finance/` check these. Code that writes to the collection directly must check them too.

- All approved sponsors together pay at most 100 percent of a category in the same term.
- Terms, years, sponsor and enrollment belong to the same tenant.
- Approving or ending it bills the affected terms again in the same transaction.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 14 financial policies and cost sharing](../designs/BATCH_14_FINANCIAL_POLICIES_AND_COST_SHARING.md)
