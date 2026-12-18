# StudyModeModel: fields that might confuse you

How students study: regular, extension, evening, weekend, online.

## 1. Index on `code` but no `code` field

The unique index `{tenantId, code}` refers to a field that does not exist, so every document has `code: null` and MongoDB allows only one study mode per tenant. Add a `code` field or remove the index.
