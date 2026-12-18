# FormSubmissionModel: fields that might confuse you

One person's answers to a form definition.

## 1. `definitionId`

Points to the exact form version that was answered.

## 2. `answers[]`

Only one value field is used per answer, depending on the field type (`textValue`, `numberValue`, `optionValues`, `filePaths`...).

## 3. `previousSubmissionId`

A resubmission keeps the old one and links to it.

## 4. `attachmentEvidence` vs answer `filePaths`

Evidence is for the whole submission; `filePaths` answer one file field.
