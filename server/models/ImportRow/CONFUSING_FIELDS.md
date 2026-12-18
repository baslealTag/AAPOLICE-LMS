# ImportRowModel: fields that might confuse you

One row of an import file: the cleaned data, validation errors and the records it created.

## 1. `normalizedData`

The cleaned row values (Mixed type) after column mapping, not the raw Excel cells.

## 2. `action` vs `status`

Action = what the row should do (create/update/skip/review). Status = how processing went.

## 3. `result.records[].recordId`

No ref because it can be any model; `model` says which.

## 4. Specific ref fields

`studentId`, `programEnrollmentId`, `personId`... are filled only for student/staff imports, for quick lookups.

## 5. `attempts`

How many times processing was tried.
