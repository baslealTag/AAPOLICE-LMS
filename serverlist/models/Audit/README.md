# AuditLogModel

**Purpose:** A record of who did what, when, and with what result, for tenant or platform events.

## Example

Registrar Sara approves a course registration: an AuditLog with `actorId` → Sara, `entityType: "StudentCourseRegistration"`, `entityId` → that record, `outcome: "success"`.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `targetTenantId` | OrganizationModel |
| `actorId` | UserModel |
| `actingForId` | UserModel |
| `delegationId` | DelegationModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Pointed to by

No other model points to this one.

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
