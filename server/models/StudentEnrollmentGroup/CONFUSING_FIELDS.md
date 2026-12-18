# StudentEnrollmentGroupModel: fields that might confuse you

Groups one student's related program enrollments under one arrangement, for example a dual degree.

## 1. Index on `code` but no `code` field

The schema has a unique index `{tenantId, code}` but no `code` field. Every document has `code: null`, so MongoDB will allow only one enrollment group per tenant. Add a `code` field or remove the index.

## 2. `studentNumberPolicy`

`shared` = all enrollments in the group use one student number. `independent` = each enrollment has its own.

## 3. `status`

`completed` when the arrangement ends normally; `cancelled` when it was stopped.

## 4. `sourceSystem` / `externalId` / `importBatchId`

Only filled for records that came from an import or an old system. A normal record created in the app leaves them empty. The partial unique index only checks rows where both strings exist.
