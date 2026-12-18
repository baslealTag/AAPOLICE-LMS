# LetterHeaderFooterVersionModel: fields that might confuse you

One version of a letterhead: header, footer and watermark images, and which documents, units and intakes it applies to.

## 1. `code` + `version` + `previousVersionId`

`code` names the family (all versions of the same letterhead); `version` is 1, 2, 3... and every version is its own document. `previousVersionId` points to the version it replaced. Other records pin the exact version `_id`, so editing an active version would change history; create a new version instead.

## 2. Empty `documentTypes`

Means the letterhead can be used for any document type.

## 3. `cohortIds` vs admission dates

Use explicit cohorts, or the `appliesToAdmissionFrom/Until` range, to pick the right letterhead for old students.

## 4. Image paths

Header, footer and watermark are upload paths. Stamps are separate (Stamp model) and copied into IssuedDocument.
