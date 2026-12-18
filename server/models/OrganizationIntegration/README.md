# OrganizationIntegrationModel

**Purpose:** A connection from a tenant to an external system, with its credentials reference and allowed permissions.

## Example

AASTU connects `provider: "moe_portal"` with `permissionIds` → [read_students]; the secret itself stays in a secrets manager.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `permissionIds[]` | PermissionModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Pointed to by

No other model points to this one.

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
