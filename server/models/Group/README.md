# GroupModel

A named bundle of permissions, what many systems call a role. Tenant admins build groups such as "Registrar officer" and hand them to staff through StaffAccess.

## Who uses it and when

- **Tenant admin** creates groups and picks their permissions.
- **StaffAccess** refers to groups; changing a group changes the rights of everyone who has it.

## Example

```js
{ name: { en: "Registrar officer", am: "የሬጅስትራር ሠራተኛ" },
  lstOfPrms: [viewStudents, approveRegistration], status: "active" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university the group belongs to. |
| `name` | Amharic + English text | yes |  | Name of the group. |
| `lstOfPrms[]` | list of: id of [PermissionModel](../Permission/README.md) |  |  | The permissions in the bundle ("list of permissions"). |
| `status` | `active` \| `inactive` |  | `active` | `inactive` groups should give no permissions and not be offered. |
| `createdBy` | id of [UserModel](../User/README.md) | yes |  | The user account that created the record. |

## Lifecycle

`active` ↔ `inactive`. Authorization code must ignore inactive groups; StaffAccess keeps pointing to them.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `createdAt`, `_id` | Lookup | Makes it fast to list records, newest or highest `createdAt` first. |
| `createdAt`, `_id` | Lookup | Makes it fast to find records by `createdAt`. |
| `status`, `createdAt`, `_id` | Lookup | Makes it fast to find records by `status`, newest or highest `createdAt` first. |
| `status`, `createdAt`, `_id` | Lookup | Makes it fast to find records by `status`, `createdAt`. |
| `name.en`, `status`, `createdAt`, `_id` | Lookup | Makes it fast to find records by `name.en`, `status`, newest or highest `createdAt` first. |
| `name.am`, `status`, `createdAt`, `_id` | Lookup | Makes it fast to find records by `name.am`, `status`, newest or highest `createdAt` first. |
| `name.en`, `status`, `createdAt`, `_id` | Lookup | Makes it fast to find records by `name.en`, `status`, `createdAt`. |
| `name.am`, `status`, `createdAt`, `_id` | Lookup | Makes it fast to find records by `name.am`, `status`, `createdAt`. |
| `lstOfPrms`, `status`, `createdAt`, `_id` | Lookup | Makes it fast to find records by `lstOfPrms`, `status`, newest or highest `createdAt` first. |
| `lstOfPrms`, `status`, `createdAt`, `_id` | Lookup | Makes it fast to find records by `lstOfPrms`, `status`, `createdAt`. |

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `lstOfPrms[]` | [PermissionModel](../Permission/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [StaffAccessModel](../StaffAccess/README.md) | `group[]` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Group names are not unique in the database. Check for duplicates.
- Every permission change here takes effect for all holders, so audit it.

## Known gaps in the current code

- `tenantId` is not in any index and is not required. Listing one tenant's groups filters through all tenants' groups, and a group saved without a tenant is accepted.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
