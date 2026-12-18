# AcademicYearModel: fields that might confuse you

One academic year in one calendar of a tenant, for example "AY2025-2026" for regular students. Terms are created under it.

## 1. `calendarCode`

Lets one tenant run more than one calendar, for example `regular_main` and `evening_main`. The same `code` (AY2025-2026) can exist once per calendar.

## 2. `endDate` is exclusive

The year ends just before `endDate`. For a year that runs to 31 Aug, store 1 Sep.

## 3. `regularTermCount`

How many regular terms the year has. Each regular AcademicTerm gets a `regularTermNumber` from 1 up to this number.

## 4. `studyModeIds` / `academicLevelIds`

Which study modes and levels this year is for. Empty means all.

## 5. `sourceSystem` / `externalId` / `importBatchId`

Only filled for records that came from an import or an old system. A normal record created in the app leaves them empty. The partial unique index only checks rows where both strings exist.
