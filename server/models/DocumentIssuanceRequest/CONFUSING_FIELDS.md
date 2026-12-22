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
