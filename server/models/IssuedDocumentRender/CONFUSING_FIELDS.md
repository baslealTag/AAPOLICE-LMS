# IssuedDocumentRenderModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. New render or new document?

Same information: new render. Changed information, such as a corrected grade: new IssuedDocument.

## 2. Why do two prints have different hashes?

A PDF contains details such as its creation time, so two files are never exactly equal. That is why `contentFingerprint` exists: it compares the information.

## 3. `reprint` and `regeneration`

Reprint: somebody wanted another copy. Regeneration: the stored file was lost or damaged.

## 4. `pending` and `failed`

Nothing can be downloaded yet. `failed` can be tried again.

## 5. `completed` does not mean "valid"

It only says the file was made. Whether the document still counts is `IssuedDocument.status`: a PDF of a revoked certificate is still a `completed` render.

## 6. Where is the layout of a certificate?

Certificates have no format model. `renderer.code` and `renderer.version` say which program part drew them. `copyType` and the QR data belong to the document, so read them there.
