# DelegationModel

**Purpose:** A temporary hand-over of some permissions from one staff position to another user, usually with a letter.

## Example

The department head (`fromPosition`) delegates "approve add/drop" (`permissionIds`) to a lecturer (`delegatee`) from 1 to 15 March.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `fromPosition` | UserPositionModel |
| `organizationUnitId` | OrganizationUnitModel |
| `delegator` | UserModel |
| `delegatee` | UserModel |
| `permissionIds[]` | PermissionModel |
| `revokedBy` | UserModel |
| `activatedBy` | UserModel |
| `rejectedBy` | UserModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| AuditLogModel | `delegationId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
