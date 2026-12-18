# TenantConnectionModel

**Purpose:** An agreement between two tenants to share specific data (courses, offerings, enrollments, user lookup).

## Example

AASTU (`requesterTenantId`) connects to AAU (`targetTenantId`) with `scopes: ["courses:read"]` after AAU approves.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `requesterTenantId` | OrganizationModel |
| `targetTenantId` | OrganizationModel |
| `requestedBy` | UserModel |
| `approvedByTarget` | UserModel |

Standard links: `createdBy` (The user who created the record.)

### Pointed to by

No other model points to this one.

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
