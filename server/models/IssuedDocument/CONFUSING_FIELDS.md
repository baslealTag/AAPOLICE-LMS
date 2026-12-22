# IssuedDocumentModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Reprint or new document?

| | Same information | Changed information |
| --- | --- | --- |
| Create | a new IssuedDocumentRender | a new IssuedDocument with `replacesId` |
| QR code | the same | a new one |

## 2. `documentHash` and `contentFingerprint`

The first belongs to a **file** and changes with every print. The second belongs to the **information** and stays the same.

## 3. `generatedAssetId` is a path

Despite its name it is not an id. It is a copy; the full list of PDFs is in IssuedDocumentRender.

## 4. `documentNumber` and `verificationId`

People read the number. The QR code uses the random id, which cannot be guessed from another document.

## 5. Hash **and** encrypted token?

The hash checks a scanned token. A hash cannot be turned back, so the encrypted copy is needed to print the same QR code again.

## 6. Three places for content

`registrationSlip` for slips, `transcript` for transcripts, `recordSnapshot` for all others. Fill only the one that fits.

## 7. Why are names and grades copied?

A document must keep saying what it said. If the registrar changes next year, this one still shows today's registrar.

## 8. `personId` and `studentId`

An applicant paying an application fee has a Person but no Student. Their receipt is found through `personId`.
