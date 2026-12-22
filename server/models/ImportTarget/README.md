# ImportTargetModel

Describes one kind of data that can be imported from Excel, such as students or staff, and the fields it accepts. It lets the import screen show friendly names instead of database field names.

## Who uses it and when

- **Developers or a platform admin** define targets, because each needs matching import code.
- **The import screen** lists published targets and suggests column matches.
- **ImportTemplate** maps spreadsheet columns to a target's fields.

## Example

```js
{ code: "students", version: 1, status: "published",
  fields: [
    { key: "person_email", label: { en: "Email", am: "ኢሜይል" }, headerAliases: ["e-mail", "email address"],
      dataType: "text", requiredOnCreate: true, displayOrder: 1 },
    { key: "program", label: { en: "Program code", am: "የፕሮግራም ኮድ" },
      dataType: "lookup", lookupKey: "program_code", displayOrder: 2 } ] }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university. |
| `code` | text (lowercased) |  |  | Stable name of the import job. Import code is chosen by it. |
| `version` | number |  | `1` | Version number, starting at 1. |
| `name` | Amharic + English text | yes |  | Title shown in the import screen. |
| `description` | Amharic + English text |  |  | What the import does. |
| `fields[]` | list of objects, see below |  |  | Fields a spreadsheet can fill. |
| `status` | `draft` \| `published` \| `retired` |  | `draft` | Only `published` targets can be chosen. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `fields[]`

Fields a spreadsheet can fill.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `key` | text (lowercased) |  |  | Stable field name used by import code. It is not a database path. |
| `label` | Amharic + English text | yes |  | Friendly name shown to users. |
| `description` | Amharic + English text |  |  | Explanation of what to put in the column. |
| `headerAliases[]` | list of: text |  |  | Other column titles recognized as this field. |
| `exampleValue` | text |  |  | Example shown to help users. |
| `dataType` | `text` \| `number` \| `date` \| `yes_no` \| `lookup` \| `media_path` |  | `text` | How to read the cell. `lookup` means the cell holds a code to be found in another model; `media_path` means a file path. |
| `lookupKey` | text (lowercased) |  |  | For `lookup` fields, which registered lookup to use. |
| `requiredOnCreate` | true/false |  | `false` | The cell must be filled when a new record is created. Updates may leave it out. |
| `displayOrder` | number |  | `0` | Position in the list. |

## Lifecycle

`draft` → `published` → `retired`. Do not edit a published target; templates depend on its exact fields. Publish a new version instead.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `code`, `version` | **Unique** | Within one tenant, no two records may have the same `code` + `version`. |
| `tenantId`, `status`, `name.en` | Lookup | The list of available imports, in name order. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [ImportTemplateModel](../ImportTemplate/README.md) | `targetId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Creating a target does not create an importer. The codes supported today by `importExecutorService` are `students`, `student_identifiers`, `staff` and `appointments`.
- `code` and `lookupKey` must be checked against a fixed list in code. Never use them as a model or collection name.

## Known gaps in the current code

- **Importing a new person fails today.** The `students` and `staff` import code does not send `fyadaNumber` or `dateOfBirth`, and Person requires both. Rows for people who already exist in the university are not affected.
- The `staff` import sends `personId` to UserPosition, which has no such field. The appointment is saved without `userID`, so it is not linked to anyone.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
