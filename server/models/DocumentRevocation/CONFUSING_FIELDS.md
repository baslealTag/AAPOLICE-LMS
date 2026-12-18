# DocumentRevocationModel: fields that might confuse you

Records that an issued document was cancelled, by whom and why.

## 1. One per document

Unique on `documentId`, so a document is revoked once. IssuedDocument `status` should also become `revoked`.

## 2. `revokedBy` vs `createdBy`

Revoked by = who decided; created by = who entered it.
