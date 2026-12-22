# StampModel

A stamp image belonging to the university or to one of its offices, used on official papers.

## Who uses it and when

- **The office responsible** uploads its stamp and replaces it when it changes.
- **Document issuing** copies the active stamp into the IssuedDocument.

## Example

```js
{ name: { en: "Registrar stamp", am: "የሬጅስትራር ማህተም" }, organizationId: aastu,
  orgType: "unit", organizationUnitId: registrarOffice, stampType: "letter",
  stamp: "/media/stamps/registrar-2026.png", status: "active" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `name` | Amharic + English text | yes |  | Name of the stamp. |
| `organizationId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The university. This model uses it instead of `tenantId`. |
| `organizationUnitId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | The office that owns it. Empty for the university's own stamp. |
| `orgType` | `organization` \| `unit` |  | `organization` | Whether the owner is the whole `organization` or a `unit`. |
| `stampType` | `letter` \| `attachment` \| `other` | yes |  | What it is stamped on. |
| `stamp` | text | yes |  | The stamp image: an uploaded file's path or image data. |
| `status` | `active` \| `inactive` |  | `active` | `active` or `inactive`. |
| `createdBy` | id of [UserModel](../User/README.md) | yes |  | The user account that created the record. |

## Lifecycle

`active` → `inactive`. To replace a stamp, first make the old one inactive, then add the new one; the other order fails on the unique index.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `organizationId`, `orgType`, `organizationUnitId`, `stampType` | **Unique**, only when `status` is `active` | One active stamp per owner and purpose. Any number of inactive ones may exist. |
| `organizationId`, `organizationUnitId`, `name.en`, `name.am` | **Unique** | A name is used once per owner. Inactive stamps count too. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `organizationId` | [OrganizationModel](../Organization/README.md) |
| `organizationUnitId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [IssuedDocumentModel](../IssuedDocument/README.md) | `stamps[].stampId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- `orgType: "unit"` needs `organizationUnitId`; `"organization"` must leave it empty.
- Only authorized staff may read stamp images. A leaked stamp can be used to forge papers.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
