# StudentInvoiceModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. No "overdue" status

Calculate it: `dueAt` has passed and `totals.balance` is above 0. With installments, compare `totals.paid` with the parts due so far. If parts of 3150.00 were due on 1 and 30 October and the student paid 3000.00 by 5 October, 150.00 is overdue.

## 2. Discount or payment?

A discount lowers the bill. If a sponsor **sends money**, it is a Payment. Never record the same money as both.

## 3. `cost_sharing`

The part the student pays back to the government after graduation. That later repayment is not followed here.

## 4. Late fees

An issued invoice cannot be changed, so a late fee is a **new** invoice whose `source` is the overdue one.

## 5. `personId` and `studentId`

An application fee is billed before a Student exists, so only `personId` is known.

## 6. Money is `Decimal128`

See [FeeScheduleVersion](../FeeScheduleVersion/CONFUSING_FIELDS.md) for how to read and save it.
