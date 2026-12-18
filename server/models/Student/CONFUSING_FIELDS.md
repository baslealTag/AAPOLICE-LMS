# StudentModel: fields that might confuse you

A person as a student of one tenant. Program details live in StudentProgramEnrollment.

## 1. Almost empty on purpose

Name, gender and contacts are on Person. Program, cohort and status are on StudentProgramEnrollment. Student numbers are on StudentIdentifier.

## 2. One per person per tenant

Unique on `{tenantId, personId}`.

## 3. `sourceSystem` / `externalId` / `importBatchId`

Only filled for records that came from an import or an old system. A normal record created in the app leaves them empty. The partial unique index only checks rows where both strings exist.
