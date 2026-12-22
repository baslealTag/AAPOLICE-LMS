# ImportRowModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `invalid` and `failed`

`invalid` = the data is wrong and nothing was attempted (missing email, unknown program). `failed` = the data looked fine but saving went wrong (a duplicate, a database error).

## 2. `action` and `status`

Action is the plan, status is the outcome: `action: "create"` with `status: "failed"` means it tried to create and could not.

## 3. `records[]` and the separate id fields

`records` is the complete list for any kind of import. The separate fields such as `studentId` are shortcuts for student and staff imports. Course imports leave them empty.

## 4. `matched` means nothing changed

The record already existed and was reused.

## 5. `normalizedData` can hold anything

It has no fixed schema. After changing something inside it, call `markModified("normalizedData")` before `save()`, or Mongoose will not notice.
