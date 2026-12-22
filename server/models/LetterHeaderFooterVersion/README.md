# LetterHeaderFooterVersionModel

One version of a university letterhead: the header, footer and watermark images, and which documents and student intakes it is for. Old versions are kept so that a student's transcript can carry the letterhead of their own intake.

## Who uses it and when

- **The registrar** uploads and publishes letterheads.
- **Document issuing** picks the right version and stores its id on the IssuedDocument.

## Example

```js
{ code: "registrar_transcript", version: 2, documentTypes: ["transcript"],
  appliesToAdmissionFrom: "2023-09-11", headerImagePath: "/media/letterheads/reg-v2-header.png",
  footerImagePath: "/media/letterheads/reg-v2-footer.png", status: "published" }
```
A student admitted in 2016 who prints a transcript in 2026 still gets version 1.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university. |
| `code` | text (lowercased) |  |  | Stable name of the letterhead. |
| `version` | number |  | `1` | Version number, starting at 1. |
| `name` | Amharic + English text | yes |  | Title for administrators. |
| `organizationUnitId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Limits it to one unit or campus. Empty means the whole university. |
| `documentTypes[]` | list of: text (lowercased) |  |  | Documents it may be used for. Empty means any. |
| `cohortIds[]` | list of: id of [CohortModel](../Cohort/README.md) |  |  | Intakes it is for. When empty, the admission-date range below is used. |
| `appliesToAdmissionFrom` | date |  |  | Earliest admission date it applies to. |
| `appliesToAdmissionUntil` | date |  |  | Latest admission date it applies to. |
| `headerImagePath` | text |  |  | Header image file. |
| `footerImagePath` | text |  |  | Footer image file. |
| `watermarkImagePath` | text |  |  | Optional watermark image file. |
| `verificationNotice` | Amharic + English text |  |  | Text asking readers to scan the QR code. |
| `status` | `draft` \| `published` \| `retired` |  | `draft` | `draft`, `published` or `retired`. |
| `publishedAt` | date |  |  | When it was published. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Lifecycle

`draft` → `published` → `retired`. A published version is never edited. `retired` means "not for new intakes", **not** "do not use": older students still need it for reprints.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `code`, `version` | **Unique** | Within one tenant, no two records may have the same `code` + `version`. |
| `tenantId`, `status`, `organizationUnitId`, `documentTypes` | Lookup | Finds letterheads for a unit and document type. |
| `tenantId`, `cohortIds`, `status` | Lookup | Finds letterheads for an intake. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `organizationUnitId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `cohortIds[]` | [CohortModel](../Cohort/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [IssuedDocumentModel](../IssuedDocument/README.md) | `letterHeaderFooterVersionId` |
| [IssuedDocumentRenderModel](../IssuedDocumentRender/README.md) | `letterHeaderFooterVersionId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Two published versions must not both match the same unit, document type and intake.
- Choose by the student's cohort or admission date, not today's date.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 11 transcripts and document issuance](../designs/BATCH_11_TRANSCRIPTS_AND_DOCUMENT_ISSUANCE.md)
