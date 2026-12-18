# AcademicTermModel: fields that might confuse you

One term (semester) inside an academic year, with its dates and calendar events such as registration week or exams.

## 1. `isRegular` + `regularTermNumber`

Regular terms (Semester 1, 2) are numbered; non-regular terms like a summer term have `isRegular: "no"` and no number. The number is unique only among regular terms of the same year.

## 2. Term `startDate`/`endDate` vs `events[]`

The term dates are the whole semester. `events` are things inside it (registration, exams). An event uses `date` when `hasDateRange` is `no`, and `startDate`/`endDate` (both inclusive) when it is `yes`.

## 3. `endDate` is exclusive

The term ends just before `endDate`.

## 4. `sourceSystem` / `externalId` / `importBatchId`

Only filled for records that came from an import or an old system. A normal record created in the app leaves them empty. The partial unique index only checks rows where both strings exist.
