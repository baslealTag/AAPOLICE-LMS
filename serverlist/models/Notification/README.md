# NotificationModel

**Purpose:** A message to one tenant member, by in-app, email or SMS, with sending status.

## Example

"Your add/drop request was approved" goes to `recipientMembershipId` → Abebe's membership with `channel: "in_app"`.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `recipientMembershipId` | TenantMembershipModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Pointed to by

No other model points to this one.

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
