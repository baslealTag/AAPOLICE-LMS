# StudentServiceChoiceModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. There is no end date

The newest approved choice that has started is in force. To go back to the cafeteria, approve a new `in_kind` choice.

## 2. `effectiveFrom` is always the first of a month

A month is either cafeteria or cash, never both, so a choice cannot start in the middle.

## 3. No choice at all

The policy's `defaultMealChoice` applies.

## 4. `nonCafe` and `not_used`

A `nonCafe` student gets the monthly cash allowance instead of meals. A `not_used` student gets neither meals nor cash.
