# FinancialPolicyVersionModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. There is no private or government field

The difference is only in the rules. One university can publish both kinds, for example for its regular and its evening students.

## 2. `studentSharePercent` and `percentOfShare`

Tuition 20000.00 with `studentSharePercent: 15` gives 3000.00. With `percentOfShare: 75` for a small load, the student owes 75 percent **of that share**: 2250.00.

## 3. `priorBalance` and `currentTermPayment`

`priorBalance` looks at **earlier** terms. `currentTermPayment` looks at the term being registered.

## 4. `mealAllowanceRecoverable` has no default

Whether meal cash is repaid is a legal decision. The system asks for it and does not assume an answer.

## 5. A new version does not change old terms

Each invoice, cost and decision keeps the id of the version it used.
