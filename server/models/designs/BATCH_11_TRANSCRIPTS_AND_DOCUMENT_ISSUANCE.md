**Purpose Of The Model (TranscriptFormatVersionModel):** is a versioned layout of the transcript body: columns, grouping, GPA display and signature places.

**Purpose Of The Model (DocumentIssuanceRequestModel):** is a request for an official document such as a transcript, followed from asking to delivery.

**Purpose Of The Model (IssuedDocumentRenderModel):** is one generated PDF file of an issued document. Reprints add a new record.

# Batch 11: transcript formats, document requests and render history

Status: **schemas written 2026-12-22. Controllers and services are not implemented.**
Models, in order: TranscriptFormatVersionModel -> DocumentIssuanceRequestModel -> IssuedDocumentRenderModel.

Field meanings are in the schema comments and in each model's `README.md` and
`CONFUSING_FIELDS.md`. Conventions are as in
[batch 4](BATCH_04_ADMISSION_AND_INITIAL_REGISTRATION.md).

## Changes to existing models

`IssuedDocumentModel` gains:

- `transcriptFormatVersionId`, `issuanceRequestId` and `currentRenderId`
- `transcript`, a typed snapshot of terms, courses, GPA, recognized credits and the award. Like `registrationSlip`, it stays empty on other document types.
- `copyType` (`official` or `student_copy`), so a student's own copy can be shown as such when it is verified
- `personId`, the person the document is about, with an index. It is the only owner of an applicant's fee receipt, because no Student exists yet
- An index on `issuanceRequestId`, and one on `transcript.terms.courses.courseResultId` to find transcripts affected by a grade change

No existing field was changed or removed.

## How it works

1. The student or registrar creates a DocumentIssuanceRequest. The system checks holds and, if there is a fee, creates an invoice.
2. After payment and approval, the system creates the IssuedDocument: letterhead, format version, transcript snapshot, signatories, stamps and QR data.
3. It then creates IssuedDocumentRender 1 and generates the PDF. If this fails, only the render is retried.
4. A reprint of unchanged content adds render 2 with the same QR code. Changed content creates a new IssuedDocument with `replacesId`, and the old one becomes `superseded`.

## Rules the services must check

- Put only `approved` and `current` CourseResults in a transcript.
- Choose the format by the student's cohort or admission date, not today's date.
- When a transcript covers more than one grading scale, print which scale applies to which grade.
- `contentFingerprint` on a render must equal the document's fingerprint.

## Examples

**TranscriptFormatVersionModel.** The 2016 intake's transcript shows score and grade. The 2026 intake's shows grade and grade point only. Each is its own version, and an old student still gets the 2016 layout when printing today.

**DocumentIssuanceRequestModel.** Sara asks for 2 official copies of her cumulative transcript for a job. She pays the invoice, the registrar approves, the document is issued, and she collects it.

**IssuedDocumentRenderModel.** Sara's transcript is printed in May (render 1) and again in August (render 2). Both have the same content and QR code but are different files, and both can be verified.

## Questions to decide

1. Which document types need payment, and which are free the first time?
2. Can a student download a student copy without approval?
3. How long are PDF files kept?
