# CourseModel: fields that might confuse you

The permanent identity of a course in the catalog, mainly its code (MATH201). Its name and content live in CourseVersion.

## 1. No `name` field

The course name lives in CourseVersion, because the name can change between versions. Show `currentVersionId`'s name.

## 2. `currentVersionId`

Only the latest version for new use. Old offerings and results keep pointing to the exact version they used.

## 3. `code` is lowercase

Stored as `math201` even if typed `MATH201`; display it in uppercase if you want.

## 4. `sourceSystem` / `externalId` / `importBatchId`

Only filled for records that came from an import or an old system. A normal record created in the app leaves them empty. The partial unique index only checks rows where both strings exist.
