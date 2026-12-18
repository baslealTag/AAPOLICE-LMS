# StudentPathwayChoiceModel: fields that might confuse you

One student's ranked program preferences in a pathway choice window, and the final decision.

## 1. `optionId` / `selectedOptionId`

No ref. They are `_id`s of items in the window's `options[]`.

## 2. `rankedPreferences` vs `selectedOptionId`

Rankings are what the student wants. `selectedOptionId` is the final result after approval and capacity checks.

## 3. `currentPlacementId`

The placement the student was in when choosing (the stage being left).

## 4. `decisionAt` vs `assignedAt`

Decision = approved. Assigned = the new placement was actually created.
