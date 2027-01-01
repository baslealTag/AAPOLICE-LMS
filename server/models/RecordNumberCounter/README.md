# RecordNumberCounterModel

The last number used for one kind of record in one year. It makes sure that two records never get the same number.

## Who uses it and when

- **Only the system**, when it gives a record its number. It has no page, and nobody edits it by hand.

## Example

```js
{ tenantId: aastu, numberType: "disciplinary_case", period: "2026", lastNumber: 31 }
```

The next disciplinary case of 2026 gets number 32, so `DIS-2026-0032`.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `numberType` | the same values as in [RecordNumberFormatModel](../RecordNumberFormat/README.md) | yes |  | Kind of number. |
| `period` | a year with 4 digits, or `all` | yes |  | The year shown in the number. `all` when the format shows no year. |
| `lastNumber` | whole number, 0 or more |  | `0` | The last number used. |

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `numberType`, `period` | **Unique** | One counter for each kind and year. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |

**Pointed to by**

No model.

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Take the next number in one step, so two people saving at once get different numbers:

```js
const counter = await RecordNumberCounterModel.findOneAndUpdate(
  { tenantId, numberType, period },
  { $inc: { lastNumber: 1 } },
  { upsert: true, new: true, session },
);
```

- Do it in the same transaction as the record. If saving the record fails, the number is not lost.
- Never lower `lastNumber`, and never delete a counter. The next number could then already be in use.
- Before the first use, set `lastNumber` to the highest number already used, for example after an import.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [RecordNumberFormatModel](../RecordNumberFormat/README.md)
