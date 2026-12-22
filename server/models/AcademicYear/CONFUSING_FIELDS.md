# AcademicYearModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `endDate` is not part of the year

The year covers `startDate` up to, but not including, `endDate`. If the last day is 31 August, store 1 September. Test with `startDate <= now && now < endDate`.

## 2. `calendarCode` and `code`

`calendarCode` picks the calendar (regular or evening). `code` picks the year in it. `ay2026-2027` can exist once in each.

## 3. Is there an "active year" flag?

No. Find the current year by date. A stored flag could go stale.

## 4. `regularTermCount` does not create terms

It is a number to check against. AcademicTerm records are created separately, and extra terms such as summer are not counted.
