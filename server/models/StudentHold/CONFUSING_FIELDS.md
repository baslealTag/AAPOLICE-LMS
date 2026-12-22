# StudentHoldModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `holdType` blocks nothing

A `financial` hold with an empty `blockedServices` has no effect. Only the list matters.

## 2. An active hold can be out of date

`status` stays `active` after `effectiveUntil`. Always compare the dates too.

## 3. `reason` and `internalNote`

The student reads `reason`. Write anything sensitive in `internalNote`, which must be asked for with `.select("+internalNote")`.

## 4. Search for holds of all programs as well

Look for holds with this `enrollmentId` **or** with none.

## 5. How to follow `source`

`subjectType` holds the model's name, so `populate("source.subjectId")` finds the right collection.
