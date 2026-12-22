# ImportRowModel

One line of an imported file: the cleaned values, any errors, and which records it created or changed.

## Who uses it and when

- **The import service** writes one per line.
- **The person importing** sees row numbers and errors in the preview.
- **Support staff** use `result.records` to find out what a line produced.

## Example

```js
{ batchId: batch, rowNumber: 14, action: "create", status: "succeeded",
  normalizedData: { person_email: "abebe@example.com", program: "MECH" },
  result: { personId: abebe, studentId: abebeStudent, records: [
    { model: "PersonModel",  recordId: abebe,        operation: "matched" },
    { model: "StudentModel", recordId: abebeStudent, operation: "created" } ] } }
```
Abebe was already known as a Person, so only the Student is new.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university. |
| `batchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The file it came from. |
| `rowNumber` | number |  | `1` | Line number in the file, used in error messages. |
| `normalizedData` | any JSON value |  |  | Cleaned values, by target field key. Its shape depends on the import target. |
| `action` | text |  | `create` | What the row should do. Intended values: create, update, skip, review. Any text is accepted by the schema. |
| `status` | `pending` \| `valid` \| `invalid` \| `processing` \| `succeeded` \| `failed` \| `skipped` |  | `pending` | See Lifecycle. |
| `validationErrors[]` | list of objects, see below |  |  | Problems found, one entry each. |
| `result` | object, see below |  |  | What the row produced. |
| `attempts` | number |  | `0` | How often processing was tried. |
| `processedAt` | date |  |  | When it was last processed. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `validationErrors[]`

Problems found, one entry each.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `field` | text |  |  | Field key with the problem. |
| `code` | text |  |  | Short error code for programs. |
| `message` | text |  |  | Explanation for people. |

### `result`

What the row produced. Empty until it succeeds.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `records[]` | list of objects, see below |  |  | Every record the row touched. |
| `studentIdentifierId` | id of [StudentIdentifierModel](../StudentIdentifier/README.md) |  |  | Student number created or found. |
| `enrollmentGroupId` | id of [StudentEnrollmentGroupModel](../StudentEnrollmentGroup/README.md) |  |  | Enrollment group created or found. |
| `programEnrollmentId` | id of [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |  |  | Program enrollment created or found. |
| `programPlacementId` | id of [StudentProgramPlacementModel](../StudentProgramPlacement/README.md) |  |  | Placement created or found. |
| `personId` | id of [PersonModel](../Person/README.md) |  |  | Person created or found. |
| `studentId` | id of [StudentModel](../Student/README.md) |  |  | Student created or found. |
| `appointmentId` | id of [UserPositionModel](../UserPosition/README.md) |  |  | Staff appointment created or found. |

### `result.records[]`

Every record the row touched.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `model` | text |  |  | Model name of the record. |
| `recordId` | id (no `ref`) |  |  | Its id. No `ref`, because it can be in any model. |
| `operation` | `created` \| `updated` \| `matched` \| `skipped` |  |  | Whether it was created, updated, only matched, or skipped. |

## Lifecycle

`pending` → `valid` or `invalid` after checking. A `valid` row goes to `processing`, then `succeeded` or `failed`. `skipped` means it was deliberately left out.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `batchId`, `rowNumber` | **Unique** | Each line is stored once per batch. |
| `tenantId`, `batchId`, `status` | Lookup | Finds the failed lines of a batch. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `batchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `result.studentIdentifierId` | [StudentIdentifierModel](../StudentIdentifier/README.md) |
| `result.enrollmentGroupId` | [StudentEnrollmentGroupModel](../StudentEnrollmentGroup/README.md) |
| `result.programEnrollmentId` | [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |
| `result.programPlacementId` | [StudentProgramPlacementModel](../StudentProgramPlacement/README.md) |
| `result.personId` | [PersonModel](../Person/README.md) |
| `result.studentId` | [StudentModel](../Student/README.md) |
| `result.appointmentId` | [UserPositionModel](../UserPosition/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Ids without a `ref`** (`populate` does not work on these; the field tables say what each one identifies): `result.records[].recordId`.

No other model points to this one.

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Read student numbers and phone numbers as text, or leading zeros are lost.
- A failed row must not leave half its records behind. The executor removes what it created, since there is no transaction across rows.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
