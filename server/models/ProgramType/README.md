# ProgramTypeModel

The kind of program: Degree, Diploma, Certificate, TVET, Short Course. One list shared by all universities.

## Who uses it and when

- **Super admin** maintains the list.
- **Program** points to it.

## Example

```js
{ name: { en: "Degree", am: "ዲግሪ" }, status: "active" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `name` | Amharic + English text | yes |  | Name of the type. |
| `description` | Amharic + English text |  |  | Optional explanation. |
| `status` | `active` \| `inactive` |  | `active` | `inactive` types are not offered for new programs. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Lifecycle

`active` ↔ `inactive`.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `name.en` | **Unique** | Each English name exists once on the platform. |
| `name.am` | **Unique** | Each Amharic name exists once on the platform. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [ProgramModel](../Program/README.md) | `programType` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Only a super admin should change it, because every university sees the change.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
