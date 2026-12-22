# DocumentRevocationModel

Records that an issued document was cancelled: which one, by whom, when and why.

## Who uses it and when

- **The registrar** revokes a document found to be wrong or fraudulent.
- **The public verification page** shows a scanned document as revoked.

## Example

A transcript was issued with a wrong name. `documentId` → that IssuedDocument, `reason: "Issued with the wrong name"`. Its `status` becomes `revoked` in the same transaction.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university. |
| `documentId` | id of [IssuedDocumentModel](../IssuedDocument/README.md) |  |  | The document being cancelled. |
| `revokedBy` | id of [UserModel](../User/README.md) |  |  | Who decided. |
| `reason` | text |  |  | Why. |
| `revokedAt` | date |  | now | When it took effect. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `documentId` | **Unique** | A document can be revoked once. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `documentId` | [IssuedDocumentModel](../IssuedDocument/README.md) |
| `revokedBy` | [UserModel](../User/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

No other model points to this one.

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Set `IssuedDocument.status` to `revoked` in the same transaction. The schema does not link the two.
- Require a reason; the schema does not.
- Never delete a revocation.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 11 transcripts and document issuance](../designs/BATCH_11_TRANSCRIPTS_AND_DOCUMENT_ISSUANCE.md)
