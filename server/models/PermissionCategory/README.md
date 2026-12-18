# PermissionCategoryModel

**Purpose:** A grouping of permissions for display (Users, Registration, Grades...).

## Example

Category "Registration" contains `approve_registration` and `view_registration`.

## Relationships

### This model points to

No links to other models apart from the standard ones below.

Standard links: `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| PermissionModel | `category` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
