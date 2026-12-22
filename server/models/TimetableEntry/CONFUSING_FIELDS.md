# TimetableEntryModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Minutes, not times

Divide by 60: 510 ÷ 60 = 8 remainder 30, so 08:30. To store 14:15, compute 14 × 60 + 15 = 855.

## 2. Local time here, UTC in ClassSession

510 always means 08:30 in Addis Ababa. The session made from it stores the UTC moment 05:30Z.

## 3. `dayOfWeek` is not JavaScript's

Here Monday is 1 and Sunday is 7. JavaScript's `getDay()` gives Sunday 0.

## 4. `weekInterval: 2` counts from when?

The schema does not say which week is the first. The generator should count from `validFrom`, so fill it in for alternate weeks.

## 5. An empty `classGroupIds` means everyone

All classes of the offering, not none.
