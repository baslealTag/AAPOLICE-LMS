# FeeScheduleVersionModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Money is `Decimal128`

Ordinary numbers make small errors: `0.1 + 0.2` gives `0.30000000000000004`. Decimal128 is exact, but needs care:

| Do | Do not |
| --- | --- |
| save as text: `"450.10"` | save as a number: `450.10` |
| read with `.toString()` | use `+` or `>` on the value directly |
| check with `notNegative` from `utils/notNegative.js` | use `min: 0` in the schema; Mongoose ignores it for Decimal128 |
| convert before sending JSON | send it as it is; it becomes `{ "$numberDecimal": "450.10" }` |

## 2. `chargeBasis` decides the quantity

`per_credit` with 18 credits: amount × 18. `per_course` with 6 courses: amount × 6. `one_time`: once.

## 3. Refunds are counted from the term start

With rules 7 days = 100% and 30 days = 50%, a student leaving on day 20 gets 50% of the `refundable` items.

## 4. Empty lists mean everybody

An empty `programIds` means every program, not none.

## 5. `refundable` does not mean "will be refunded"

It only lets `refundRules` apply.

## 6. `meal` and `meal_allowance`

`meal` is what a month in the cafeteria costs. `meal_allowance` is the cash paid to a nonCafe student, who does not eat there. The two prices can differ.
