# DocumentRevocationModel

**Purpose:** Records that an issued document was cancelled, by whom and why.

## Example

A transcript issued with an error is revoked: `documentId` → that IssuedDocument, `reason: "Wrong grade"`. The verification page then shows it as revoked.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `documentId` | IssuedDocumentModel |
| `revokedBy` | UserModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Pointed to by

No other model points to this one.

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
