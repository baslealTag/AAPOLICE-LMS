# StaffAccessModel

**Purpose:** Gives a tenant member staff permissions, through a group plus extra or removed permissions, optionally limited to a unit.

## Example

Sara's membership gets group "Registrar officer" for unit "College of Engineering" with `includeDescendants: true`, plus `addPrms` → [issue_transcript].

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `membershipId` | TenantMembershipModel |
| `organizationUnitId` | OrganizationUnitModel |
| `group[]` | GroupModel |
| `addPrms[]` | PermissionModel |
| `restrictedPrms[]` | PermissionModel |
| `grantedBy` | UserModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.)

### Pointed to by

No other model points to this one.

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
