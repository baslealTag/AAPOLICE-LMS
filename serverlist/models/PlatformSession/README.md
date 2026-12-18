# PlatformSessionModel

**Purpose:** A login session at platform level (super admin / platform users), not tied to one tenant.

## Example

A platform admin logs in from Chrome; one PlatformSession with `userId` → that admin is created and expires automatically at `expiresAt`.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `userId` | UserModel |
| `revokedBy` | UserModel |

Standard links: `createdBy` (The user who created the record.)

### Pointed to by

No other model points to this one.

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
