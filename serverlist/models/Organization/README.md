# OrganizationModel

**Purpose:** A tenant: an institution using the system (for example AASTU), optionally a branch of a parent organization.

## Example

AASTU is an Organization. Almost every other record has `tenantId` → AASTU.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `parentOrg` | OrganizationModel |

Standard links: `createdBy` (The user who created the record.)

### Pointed to by

Almost every model points here through `tenantId`. Other links:

| Model | Field |
| --- | --- |
| AuditLogModel | `targetTenantId` |
| OrganizationModel | `parentOrg` |
| PersonModel | `tenantIds[]` |
| StampModel | `organizationId` |
| TenantConnectionModel | `requesterTenantId` |
| TenantConnectionModel | `targetTenantId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
