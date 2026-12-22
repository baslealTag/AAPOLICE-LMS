# EnrollmentGroupTypeModel

The reason two or more of a student's enrollments are linked: fast-track, dual degree, joint degree, concurrent study.

## Who uses it and when

- **Tenant admin** maintains the list.
- **StudentEnrollmentGroup** uses it to say what kind of link it is.

## Example

```js
{ code: "dual_degree", name: { en: "Dual degree", am: "ጥምር ዲግሪ" }, status: "active" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university. |
| `code` | text (lowercased) |  |  | Stable short name. Stored in lowercase. |
| `name` | Amharic + English text | yes |  | Name shown to users. |
| `description` | Amharic + English text |  |  | Optional explanation. |
| `status` | `active` \| `inactive` |  | `active` | `inactive` types are not offered for new links. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Lifecycle

`active` ↔ `inactive`. Do not delete a type that groups use.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `code` | **Unique** | Each code exists once in a university. |
| `tenantId`, `status`, `name.en` | Lookup | Active types in name order. |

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
| [StudentEnrollmentGroupModel](../StudentEnrollmentGroup/README.md) | `groupTypeId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- A new StudentEnrollmentGroup needs an active type from the same tenant.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
