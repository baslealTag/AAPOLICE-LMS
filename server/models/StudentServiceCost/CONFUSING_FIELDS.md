# StudentServiceCostModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `fullCost` is not what the student owes

Tuition 20000.00 with a 15 percent share: `fullCost` 20000.00, `governmentFunded` 17000.00, `studentObligation` 3000.00.

## 2. A government-funded cost has an obligation of 0

It is still saved, so the university knows what was spent.

## 3. `periodKey`

Cafeteria and cash both use `meal:2027-03`. That is why one month can never have both.
