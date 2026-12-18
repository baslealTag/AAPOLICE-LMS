# IssuedDocumentModel: fields that might confuse you

A generated official document (transcript, letter, registration slip...) with its number, letterhead, signatories, stamps and verification data.

## 1. `documentNumber` vs `verificationId`

The number is printed for people. `verificationId` is a random public id in the QR/URL.

## 2. `verificationTokenHash` / `verificationTokenEncrypted`

Hidden (select: false). The hash checks a token; the encrypted copy reproduces the same QR on reprint.

## 3. `documentHash` vs `contentFingerprint`

The first is the hash of the PDF file. The second is the hash of the data shown, to detect whether a reprint has the same content.

## 4. `signatories[]` and `stamps[]`

Copies taken at issuance. Later changes to the person's signature or the stamp do not change this document.

## 5. `recordSnapshot` vs `registrationSlip`

`registrationSlip` is a typed snapshot only for registration slips; other document types use the free-form `recordSnapshot`.

## 6. `status`

`superseded` = replaced by a newer document (see `replacesId` on the new one). `revoked` = cancelled (see DocumentRevocation).

## 7. `generatedAssetId`

The path of the generated PDF, despite the name "Id".
