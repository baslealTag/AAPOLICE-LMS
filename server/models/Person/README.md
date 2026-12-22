# PersonModel

The real human being: name, contacts, national ID, birth date, address and signature. One person has one record, shared by every university and role they have.

## Who uses it and when

- **Registration, admission and staff import** find or create the Person first, before any student or staff record.
- **Document issuing** copies the name and signature from here.
- **Profile screens** show and update contact details.

## Example

```js
{ name: { en: "Abebe Kebede", am: "አበበ ከበደ" }, email: "abebe@example.com", phoneNumbers: "+251911000000",
  fyadaNumber: "1234-5678-9012", gender: "male", dateOfBirth: "2005-03-14",
  tenantIds: [aastu], address: { region: { en: "Addis Ababa", am: "አዲስ አበባ" } } }
```
Abebe's User (login), Student record and any UserPosition lead back to this one Person.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantIds[]` | list of: id of [OrganizationModel](../Organization/README.md) |  |  | Universities allowed to see this person. It controls visibility only; it gives no role or permission. |
| `name` | Amharic + English text | yes |  | Full name. |
| `personalTitle` | Amharic + English text |  |  | Title such as Dr. or Ato. |
| `phoneNumbers` | text | yes |  | One phone number, despite the plural name. |
| `fyadaNumber` | text | yes |  | Fayda national ID number. |
| `faydaVerifiedAt` | date |  |  | When the Fayda number was confirmed. Empty means entered but not verified. |
| `email` | text (lowercased) | yes |  | Email address, stored in lowercase. |
| `gender` | `male` \| `female` | yes |  | `male` or `female`. |
| `dateOfBirth` | date | yes |  | Birth date in the Gregorian calendar. |
| `address` | object, see below |  |  | Home address. |
| `profilePictureAssetId` | text |  |  | Path of the uploaded picture. It is text, not an id, despite the name. |
| `signature` | text |  |  | Image of the person's signature as Base64 text. |

### `address`

Home address. All parts are optional and in both languages.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `region` | Amharic + English text |  |  | Region or city administration. |
| `city` | Amharic + English text |  |  | City or town. |
| `zone` | Amharic + English text |  |  | Zone, or sub-city in large cities. |
| `woreda` | Amharic + English text |  |  | Woreda. |
| `kebele` | Amharic + English text |  |  | Kebele. |
| `details` | Amharic + English text |  |  | House number or directions. |

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `email` | **Unique** | One Person per email address across **all** universities. |
| `fyadaNumber` | **Unique** | One Person per Fayda number across **all** universities. |
| `phoneNumbers` | Lookup | Finds a person by phone. Not unique, because families share phones. |
| `name.en`, `_id` | Lookup | Search and page through people by English name. |
| `name.am`, `_id` | Lookup | Search and page through people by Amharic name. |
| `tenantIds`, `name.en`, `_id` | Lookup | The same search limited to one university. Use this one in tenant screens. |
| `tenantIds`, `name.am`, `_id` | Lookup | The same search limited to one university, in Amharic. |
| `tenantIds`, `email` | Lookup | Email lookup inside one university. |
| `tenantIds`, `phoneNumbers` | Lookup | Phone lookup inside one university. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantIds[]` | [OrganizationModel](../Organization/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [ImportRowModel](../ImportRow/README.md) | `result.personId` |
| [IssuedDocumentModel](../IssuedDocument/README.md) | `personId` |
| [IssuedDocumentModel](../IssuedDocument/README.md) | `signatories[].personId` |
| [StudentModel](../Student/README.md) | `personId` |
| [UserModel](../User/README.md) | `personId` |
| [AdmissionApplicationModel](../AdmissionApplication/README.md) | `personId` |
| [InitialStudentRegistrationModel](../InitialStudentRegistration/README.md) | `personId` |
| [RegistrationExceptionRequestModel](../RegistrationExceptionRequest/README.md) | `personId` |
| [StudentInvoiceModel](../StudentInvoice/README.md) | `personId` |
| [PaymentModel](../Payment/README.md) | `personId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Before creating a Person, search by email, phone and Fayda number. If found, add the tenant to `tenantIds` instead of creating a copy.
- Tenant screens must always filter by `tenantIds`, for example `findOne({ _id, tenantIds: tenantId })`.
- If an email already exists in another university, do not reveal that person's details in the error.
- Check the signature's image type and size, and leave it out of normal search results.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
