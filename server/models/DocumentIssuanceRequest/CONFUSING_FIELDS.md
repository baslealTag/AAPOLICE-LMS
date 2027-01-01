# DocumentIssuanceRequestModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Request, document, PDF

| Model | Is |
| --- | --- |
| DocumentIssuanceRequest | the asking |
| IssuedDocument | the official record with a QR code |
| IssuedDocumentRender | one PDF file of it |

## 2. Approved but nothing arrives

Look at `issuance.lastError`. When making the PDF fails, the status stays `approved` and the system tries again.

## 3. `copies: 2` is one document

Both papers have the same number and the same QR code.

## 4. `onBehalfOf` is yes or no

The person asking is in `requestedBy`.

## 5. `eligibility` can be out of date

It is the last check. A hold can be placed one hour later.

## 6. Nothing says "this is a reprint"

The student only asks for a document. The system compares the information: unchanged means another PDF of the current document, changed means a new document. `issuance.issuedDocumentId` names the document in both cases, and the PDF made for this request is the IssuedDocumentRender with its `issuanceRequestId`.

## 7. Which graduation?

A certificate needs `graduationApplicationId`, because an integrated BSc+MSc student graduates twice in one enrollment.
