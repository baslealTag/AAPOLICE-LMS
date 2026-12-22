# OrganizationUnitTypeModel

The kinds of units a university has (Campus, College, Department, Office) and which kind may sit under which. It is a small setup list each tenant defines once, before building its unit tree.

## Who uses it and when

- **Tenant admin** sets up the types when the university is first configured.
- **The unit screen** reads `allowedParentTypeIds` to offer only sensible parents when someone creates an OrganizationUnit.

## Example

```js
// "Department" may sit under a College or a School
{ name: { en: "Department", am: "ትምህርት ክፍል" },
  allowedParentTypeIds: [collegeTypeId, schoolTypeId], status: "active" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `name` | Amharic + English text | yes |  | Name of the type, such as College or Department. |
| `description` | Amharic + English text |  |  | Optional explanation of when to use this type. |
| `allowedParentTypeIds[]` | list of: id of [OrganizationUnitTypeModel](../OrganizationUnitType/README.md) |  |  | Types a unit of this type may be placed under. An empty list normally means a top-level type. |
| `status` | `active` \| `inactive` |  | `active` | `inactive` types stay on existing units but should not be offered for new ones. |
| `createdBy` | id of [UserModel](../User/README.md) | yes |  | The user account that created the record. |

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `name` | **Unique** | Intended to stop duplicate names. It compares the whole name object, so only an exact match of **both** languages is rejected (see the confusing-fields page). |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `allowedParentTypeIds[]` | [OrganizationUnitTypeModel](../OrganizationUnitType/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [OrganizationUnitTypeModel](../OrganizationUnitType/README.md) | `allowedParentTypeIds[]` |
| [OrganizationUnitModel](../OrganizationUnit/README.md) | `typeId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- `allowedParentTypeIds` must belong to the same tenant.
- When a unit is created or moved, its parent's type must be in this list. The schema does not check it.
- Avoid loops, such as College under Department and Department under College.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
