# StudentIdentifierModel: fields that might confuse you

A student number (ID) given to a student, with its numbering rule and validity dates.

## 1. Separate from Student

A student can have more than one number over time (legacy number, new number). Only the identifier records hold numbers.

## 2. `numberPolicy`

How the number is used: one for life, shared in an enrollment group, one per program, or an old number.

## 3. `studentNumber` is globally unique in the tenant

Even an inactive number cannot be reused.

## 4. `sourceSystem` / `externalId` / `importBatchId`

Only filled for records that came from an import or an old system. A normal record created in the app leaves them empty. The partial unique index only checks rows where both strings exist.
