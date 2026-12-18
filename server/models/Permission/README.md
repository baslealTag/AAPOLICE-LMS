# PermissionModel

**Purpose:** One action that can be allowed, such as `view_users` or `approve_registration`.

## Example

`approve_registration` belongs to category "Registration". Groups, staff access and delegations list it.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `category` | PermissionCategoryModel |

Standard links: `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| DelegationModel | `permissionIds[]` |
| GroupModel | `lstOfPrms[]` |
| OrganizationIntegrationModel | `permissionIds[]` |
| StaffAccessModel | `addPrms[]` |
| StaffAccessModel | `restrictedPrms[]` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
