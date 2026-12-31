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

## 6. A hold for a suspension has no end date

After a suspension, for grades or for misconduct, the student does not get in by waiting. The hold ends when their [ReadmissionRequest](../ReadmissionRequest/README.md) is approved, so leave `effectiveUntil` empty.
