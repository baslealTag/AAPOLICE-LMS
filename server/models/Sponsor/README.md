# SponsorModel

An organization or person that pays for students, such as an employer, a ministry or an NGO. A relative who pays once does not need a record; `payerName` on the [Payment](../Payment/README.md) is enough.

## Who uses it and when

- **Finance** registers the sponsor.
- **StudentSponsorship** says which students it pays for.
- **StudentInvoice and Payment** name it.

## Example

```js
{ code: "police_commission", name: { en: "Police Commission", am: "ፖሊስ ኮሚሽን" }, sponsorType: "government_agency",
  contact: { name: "Finance office", phone: "+2511..." }, status: "active" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the service may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Taken from the signed-in session, never from the request body, and every query is filtered by it. |
| `code` | text (lowercased) | yes |  | Short unique name. |
| `name` | Amharic + English text | yes |  | Name printed on invoices. |
| `sponsorType` | `government_agency` \| `employer` \| `ngo` \| `foundation` \| `individual` \| `other` | yes |  | Kind of sponsor. |
| `contact` | object, see below |  |  | Whom finance talks to. |
| `taxNumber` | text |  |  | Taxpayer number (TIN). |
| `status` | `active` \| `inactive` |  | `active` | `inactive` = no new sponsorship can be approved. Old ones stay valid. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `contact`

Whom finance talks to.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `name` | text |  |  | Person or office. |
| `phone` | text |  |  | Phone. |
| `email` | text (lowercased) |  |  | Email. |
| `address` | text |  |  | Address. |

## Lifecycle

`active` or `inactive`. A sponsor is not deleted, because invoices point to it.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `code` | **Unique** | A code is used once. |
| `tenantId`, `status`, `sponsorType` | Lookup | Sponsors by kind. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | One imported record is saved once. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [StudentInvoiceModel](../StudentInvoice/README.md) | `sponsorId` |
| [PaymentModel](../Payment/README.md) | `sponsorId` |
| [StudentAccountTransactionModel](../StudentAccountTransaction/README.md) | `sponsorId` |
| [StudentSponsorshipModel](../StudentSponsorship/README.md) | `sponsorId` |

## Rules the schema does not enforce

The services in `services/Finance/` check these. Code that writes to the collection directly must check them too.

- A sponsor's debt and unspent money are not saved here. They are calculated from its invoices and payments.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 14 financial policies and cost sharing](../designs/BATCH_14_FINANCIAL_POLICIES_AND_COST_SHARING.md)
