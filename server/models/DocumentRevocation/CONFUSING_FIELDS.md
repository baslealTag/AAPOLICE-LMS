# DocumentRevocationModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Revoked or superseded?

| Situation | What to do |
| --- | --- |
| A corrected version replaces it | New IssuedDocument with `replacesId`; the old one becomes `superseded`. No revocation record. |
| It should never have been valid | DocumentRevocation; the document becomes `revoked`. |

## 2. Revoking cannot be undone here

There is no status or "restored" field, and only one record per document. If a revocation was a mistake, issue a new document.

## 3. `revokedBy` and `createdBy`

The first made the decision, the second typed it in. Often the same person.
