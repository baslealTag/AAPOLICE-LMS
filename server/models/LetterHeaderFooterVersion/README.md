# LetterHeaderFooterVersionModel

**Purpose:** One version of a letterhead: header, footer and watermark images, and which documents, units and intakes it applies to.

## Example

Letterhead `registrar_2026` v1 for `documentTypes: ["transcript"]` is used by IssuedDocuments through `letterHeaderFooterVersionId`.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `organizationUnitId` | OrganizationUnitModel |
| `cohortIds[]` | CohortModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| IssuedDocumentModel | `letterHeaderFooterVersionId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
