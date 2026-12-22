# StudentPathwayChoiceModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `optionId` is not a program id

It is the `_id` of an item inside `PathwayChoiceWindow.options[]`, so it has no `ref`. To show the program: `window.options.id(optionId).programId`.

## 2. Wanted and received

`rankedPreferences` never changes after submission. `selectedOptionId` is the result and may be any of them.

## 3. Approved does not mean moved

`decisionAt` is filled when approved. The student moves when the placement is created, shown by `assignedAt`. There is no status for it.
