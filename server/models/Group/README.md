# GroupModel

**Purpose:** A named permission group (role) that bundles permissions.

## Example

Group "Registrar officer" has `lstOfPrms` → [view_students, approve_registration]. A StaffAccess gives this group to a staff member.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `lstOfPrms[]` | PermissionModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| StaffAccessModel | `group[]` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
