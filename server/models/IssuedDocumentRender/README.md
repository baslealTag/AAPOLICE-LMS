# IssuedDocumentRenderModel

One PDF file made from an issued document. Every print or reprint adds a record, so each PDF ever given out can still be verified.

## Who uses it and when

- **The PDF generator** creates it and fills in the result.
- **The verification page** finds an uploaded PDF by its hash.

## Example

| renderNumber | reason | renderedAt | contentFingerprint | documentHash |
| --- | --- | --- | --- | --- |
| 1 | `initial` | May 2026 | `f1c9…` | `aa01…` |
| 2 | `reprint` | August 2026 | `f1c9…` (same) | `7be4…` (different) |

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `issuedDocumentId` | id of [IssuedDocumentModel](../IssuedDocument/README.md) | yes |  | The document. |
| `renderNumber` | number | yes |  | 1, 2, 3 … for this document. |
| `reason` | `initial` \| `reprint` \| `regeneration` |  | `initial` | `initial`, `reprint`, or `regeneration` when the file was lost or damaged. |
| `issuanceRequestId` | id of [DocumentIssuanceRequestModel](../DocumentIssuanceRequest/README.md) |  |  | Request for this copy. Empty for automatic documents. |
| `letterHeaderFooterVersionId` | id of [LetterHeaderFooterVersionModel](../LetterHeaderFooterVersion/README.md) |  |  | Letterhead used. |
| `transcriptFormatVersionId` | id of [TranscriptFormatVersionModel](../TranscriptFormatVersion/README.md) |  |  | Transcript layout used. |
| `renderer` | object, see below |  |  | Program part that drew it. |
| `contentFingerprint` | text | sometimes |  | Fingerprint of the information. Must equal the document's. Required once `status` is `completed`. |
| `filePath` | text | sometimes |  | Path of the private PDF. Required once `status` is `completed`. |
| `documentHash` | text | sometimes |  | SHA-256 of exactly this file. Required once `status` is `completed`. |
| `fileSizeBytes` | number |  |  | Size, in bytes. |
| `pageCount` | number |  |  | Number of pages. |
| `idempotencyKey` | text |  |  | Key that stops the same print from being made twice. |
| `attempts` | number |  | `0` | Number of tries. |
| `lastAttemptAt` | date |  |  | Last try. |
| `lastError` | text |  |  | What went wrong last time. |
| `status` | `pending` \| `completed` \| `failed` |  | `pending` | `pending`, `completed` or `failed`. |
| `renderedAt` | date | sometimes |  | When it was finished. Required once `status` is `completed`. |
| `renderedBy` | id of [UserModel](../User/README.md) |  |  | Who asked for it. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `renderer`

Program part that drew it.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `code` | text (lowercased) |  |  | Its name. |
| `version` | text |  |  | Its version. |

## Lifecycle

`pending` → `completed`, or `failed` → tried again. When completed, copy the path and hash to the IssuedDocument and set its `currentRenderId`.

A `completed` render cannot be changed or deleted through Mongoose. Until then, change it by loading it and calling `save()`; update and delete queries are always refused.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `issuedDocumentId`, `renderNumber` | **Unique** | Render numbers do not repeat for a document. |
| `tenantId`, `documentHash` | Lookup | Finds which document a PDF belongs to. |
| `tenantId`, `issuanceRequestId` | Lookup | PDFs made for a request. |
| `tenantId`, `status`, `createdAt` | Lookup | PDFs still to be made. |
| `tenantId`, `idempotencyKey` | **Unique**, only when `idempotencyKey` is set | The same print is made once. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `issuedDocumentId` | [IssuedDocumentModel](../IssuedDocument/README.md) |
| `issuanceRequestId` | [DocumentIssuanceRequestModel](../DocumentIssuanceRequest/README.md) |
| `letterHeaderFooterVersionId` | [LetterHeaderFooterVersionModel](../LetterHeaderFooterVersion/README.md) |
| `transcriptFormatVersionId` | [TranscriptFormatVersionModel](../TranscriptFormatVersion/README.md) |
| `renderedBy` | [UserModel](../User/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [IssuedDocumentModel](../IssuedDocument/README.md) | `currentRenderId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Never delete or overwrite a completed render in the collection directly, and never overwrite its file.
- After finding a PDF by `documentHash`, read the IssuedDocument's `status` and report `superseded` or `revoked`. A real file can belong to a document that is no longer valid.
- If two prints take the same `renderNumber`, the unique index refuses the second. Read the highest number again and retry.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 11 transcripts and document issuance](../designs/BATCH_11_TRANSCRIPTS_AND_DOCUMENT_ISSUANCE.md)
