# PermissionModel

One action the system can allow or refuse, such as `view_users` or `approve_registration`. It is a shared list for the whole platform, not one per university.

## Who uses it and when

- **Developers and super admins** add permissions when a feature needs one.
- **Route checks** ask for a permission by its `code_name`.
- **Tenant admins** choose from the list when building a Group.

## Example

```js
{ code_name: "approve_registration", name: { en: "Approve registration", am: "ምዝገባ ማጽደቅ" },
  category: registrationCategory, isSensitivePermission: "yes" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `code_name` | text (lowercased) | yes |  | Stable key used in code. Do not rename it after release. |
| `name` | Amharic + English text | yes |  | Label shown to administrators. |
| `category` | id of [PermissionCategoryModel](../PermissionCategory/README.md) | yes |  | Heading it is listed under. |
| `isSensitivePermission` | `yes` \| `no` |  | `no` | Marks a permission that needs extra care, such as another confirmation or closer auditing. |
| `createdBy` | id of [UserModel](../User/README.md) | yes |  | The user account that created the record. |

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `code_name` | **Unique** | Each code exists once on the whole platform. |
| `name.en` | Lookup | Makes it fast to find records by `name.en`. |
| `name.am` | Lookup | Makes it fast to find records by `name.am`. |
| `category` | Lookup | Makes it fast to find records by `category`. |
| `createdAt`, `_id` | Lookup | Makes it fast to list records, newest or highest `createdAt` first. |
| `createdAt`, `_id` | Lookup | Makes it fast to find records by `createdAt`. |
| `category`, `createdAt` | Lookup | Makes it fast to find records by `category`, `createdAt`. |
| `category`, `createdAt` | Lookup | Makes it fast to find records by `category`, newest or highest `createdAt` first. |
| `createdBy`, `createdAt` | Lookup | Makes it fast to find records by `createdBy`, newest or highest `createdAt` first. |
| `category`, `createdAt`, `_id` | Lookup | Makes it fast to find records by `category`, newest or highest `createdAt` first. |
| `name.en`, `createdAt`, `_id` | Lookup | Makes it fast to find records by `name.en`, newest or highest `createdAt` first. |
| `name.am`, `createdAt`, `_id` | Lookup | Makes it fast to find records by `name.am`, newest or highest `createdAt` first. |

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `category` | [PermissionCategoryModel](../PermissionCategory/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [DelegationModel](../Delegation/README.md) | `permissionIds[]` |
| [GroupModel](../Group/README.md) | `lstOfPrms[]` |
| [OrganizationIntegrationModel](../OrganizationIntegration/README.md) | `permissionIds[]` |
| [StaffAccessModel](../StaffAccess/README.md) | `addPrms[]` |
| [StaffAccessModel](../StaffAccess/README.md) | `restrictedPrms[]` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Changing `code_name` breaks every route that checks it.
- Before deleting a permission, remove it from Group, StaffAccess and Delegation. MongoDB leaves dangling ids otherwise.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
