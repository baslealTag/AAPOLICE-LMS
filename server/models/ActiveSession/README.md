# ActiveSessionModel

**Purpose:** A login session inside one tenant, through one membership, for the student or staff portal.

## Example

Abebe logs in to the student portal of AASTU: `tenantId` → AASTU, `membershipId` → his AASTU membership, `portal: "student"`.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `userId` | UserModel |
| `membershipId` | TenantMembershipModel |
| `revokedBy` | UserModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Pointed to by

No other model points to this one.

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
