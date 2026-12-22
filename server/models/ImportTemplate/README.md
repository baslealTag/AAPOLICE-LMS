# ImportTemplateModel

Says how the columns of one spreadsheet layout match the fields of an import target. Save it once and reuse it for every file with the same layout.

## Who uses it and when

- **The registrar or an admin** confirms the column matches and publishes the template.
- **ImportBatch** names the template used for each uploaded file.

## Example

```js
{ code: "legacy_students", version: 1, targetId: studentsV1, blankCellPolicy: "preserve", status: "published",
  mappings: [ { column: "Email Address", fieldKey: "person_email", required: true },
              { column: "Prog.",         fieldKey: "program",      required: true } ] }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university. |
| `code` | text (lowercased) |  |  | Stable name of the layout. |
| `version` | number |  | `1` | Version number, starting at 1. |
| `targetId` | id of [ImportTargetModel](../ImportTarget/README.md) |  |  | The exact ImportTarget version whose fields are used. |
| `mappings[]` | list of objects, see below |  |  | One entry per spreadsheet column that should be read. |
| `blankCellPolicy` | text |  | `preserve` | What an empty cell does on update. `preserve` keeps the old value, `clear_optional` empties optional fields. Only a comment lists these values, so any text is accepted. |
| `status` | `draft` \| `published` \| `retired` |  | `draft` | Only `published` templates can be used. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `mappings[]`

One entry per spreadsheet column that should be read. Unlisted columns are ignored.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `column` | text |  |  | Column title exactly as in the file. |
| `fieldKey` | text (lowercased) |  |  | The target field's `key` it fills. |
| `required` | true/false |  | `false` | Whether every row must have a value in this column. |

## Lifecycle

`draft` → `published` → `retired`. Past batches refer to the exact version, so publish a new version when the layout changes.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `code`, `version` | **Unique** | Within one tenant, no two records may have the same `code` + `version`. |
| `tenantId`, `targetId`, `status` | Lookup | Published templates available for a target. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `targetId` | [ImportTargetModel](../ImportTarget/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [ImportBatchModel](../ImportBatch/README.md) | `templateId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Each `fieldKey` must exist in the target and appear once.
- Every `requiredOnCreate` field of the target must be mapped if the import creates records.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
