# IPModel

**Purpose:** An allow or deny rule for an IP address in a tenant.

## Example

AASTU blocks `address: "10.0.5.20"` with `action: "deny"` until `validUntil`.

## Relationships

### This model points to

No links to other models apart from the standard ones below.

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Pointed to by

No other model points to this one.

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
