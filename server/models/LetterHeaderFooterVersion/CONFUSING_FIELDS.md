# LetterHeaderFooterVersionModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Which intakes does it apply to?

If `cohortIds` has entries, only those cohorts count. If it is empty, the admission-date range counts. Filling in both invites mistakes.

## 2. An empty list means "all"

Empty `documentTypes` = any document. Empty `organizationUnitId` = any unit. Leaving something out makes the letterhead apply more widely.

## 3. Is there a stamp or signature here?

No. This model holds only the paper's fixed artwork. Stamps are in Stamp, signatures on Person, and both are copied into IssuedDocument.

## 4. Letterhead or transcript format?

This is the top and bottom of the page. Columns, grading legend and layout of a transcript are in TranscriptFormatVersion.

## 5. There is no link to the previous version

Use `code` and `version`.
