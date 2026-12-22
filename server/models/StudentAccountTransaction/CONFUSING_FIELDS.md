# StudentAccountTransactionModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Why not calculate from invoices and payments?

You could, but it would not show the balance on an earlier date, nor adjustments. This is the statement; the others are the business records.

## 2. `debit` and `credit`

| | Example | Balance |
| --- | --- | --- |
| `debit` | invoice, late fee, refund paid out | goes up |
| `credit` | payment, discount | goes down |

It is the university's view, so it can look opposite to your own bank statement.

## 3. A negative balance is good for the student

−500.00 means the university owes the student 500.00.

## 4. A refund is a debit

The student had credit, received the money, and the credit is gone.

## 5. `postedAt` and `createdAt`

Imported history has old accounting dates but was created today. Use `sequence`, not dates, for the order.
