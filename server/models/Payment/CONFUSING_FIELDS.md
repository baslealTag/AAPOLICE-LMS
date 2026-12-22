# PaymentModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `paymentNumber` and `providerReference`

Ours, and the bank's.

## 2. Refund or reversal?

- **Refund:** the payment was real and money goes back. A **new** Payment with `direction: "refund"`.
- **Reversal:** the payment turned out not to be real. The **same** record becomes `reversed`.

## 3. A refund is a positive number

500.00 paid back is `amount: "500.00"` with `direction: "refund"`. Look at the direction before adding payments up.

## 4. What is `current` for?

A reference typed for the wrong student would block the right one. When that record is rejected, `current` becomes `no` and the reference can be used again.

## 5. One sponsor transfer for 40 students

The bank gives one reference, so save **one** Payment with 40 allocations and leave `personId` and `studentId` empty. Each student still gets an own account line.

## 6. `paidAt`, `createdAt`, `confirmedAt`

Paid on Friday, entered on Monday, confirmed on Tuesday. Use `paidAt` to judge lateness.

## 7. Money is `Decimal128`

See [FeeScheduleVersion](../FeeScheduleVersion/CONFUSING_FIELDS.md) for how to read and save it.
