**Purpose Of The Model (FeeScheduleVersionModel):** is a versioned price list for tuition and other fees.

**Purpose Of The Model (StudentInvoiceModel):** is one bill to a student, with its lines, discounts, due dates and balance.

**Purpose Of The Model (PaymentModel):** is money received from a student or sponsor, or refunded to a student.

**Purpose Of The Model (StudentAccountTransactionModel):** is one line of a student's account statement. Lines are only added, never changed.

# Batch 12: fees, invoices, payments and student accounts

Status: **schemas written 2026-12-22. Controllers and services are not implemented.**
Models, in order: FeeScheduleVersionModel -> StudentInvoiceModel -> PaymentModel -> StudentAccountTransactionModel.

Field meanings are in the schema comments and in each model's `README.md` and
`CONFUSING_FIELDS.md`. Conventions are as in
[batch 4](BATCH_04_ADMISSION_AND_INITIAL_REGISTRATION.md).

## Changes to existing models

None by this batch itself. A receipt is an `IssuedDocumentModel`, and an applicant's receipt uses its `personId` (see [batch 11](BATCH_11_TRANSCRIPTS_AND_DOCUMENT_ISSUANCE.md)).

## How it works

1. Finance publishes a FeeScheduleVersion for a year and a group of students.
2. A finalized term registration, document request or housing allocation creates a StudentInvoice from it. Discounts are added before issuing.
3. The student pays. The Payment is checked with the bank or telebirr, confirmed, and allocated to one or more invoices.
4. Every charge, discount, payment and refund also adds a StudentAccountTransaction line with the new balance.
5. A job finds overdue invoices, creates a separate late-fee invoice for each (its `source` is the overdue invoice), and may place a financial StudentHold. Paying releases the hold.

## Rules the services must check

- Money fields are `Decimal128`, because ordinary numbers cannot store every amount exactly. Convert them to text before sending JSON.
- Confirming a payment, updating the invoice totals and adding ledger lines happen in one transaction.
- The sum of `allocations` cannot be more than the payment, or more than an invoice's balance.
- An invoice and its payments must have the same currency.
- An application fee or first registration fee is billed to `personId`, because there is no Student yet. When initial registration is finalized, set `studentId` on those invoices and payments and add their ledger lines.
- Save one sponsor transfer for many students as one Payment with an allocation per invoice.
- Set a payment's `current` to `no` when it is rejected, cancelled or reversed, so its bank reference can be used again.
- Never edit an issued invoice, a confirmed payment or a ledger line. Void, reverse or refund instead.
- Never store card numbers or bank passwords.

## Examples

**FeeScheduleVersionModel.** "Evening BSc 2026 v1" charges 450.00 birr per credit and 200.00 birr registration per term. Prices rise in 2027, so v2 is published. Invoices from 2026 still point to v1.

**StudentInvoiceModel.** Abebe registers for 18 credits. Invoice INV-2026-00412 has tuition 8100.00 and registration 200.00, a scholarship of 2000.00, and a total of 6300.00 birr. He pays 3000.00, so the balance is 3300.00.

**PaymentModel.** Abebe pays 3000.00 birr by telebirr, reference CJ82K1. After it is confirmed, 3000.00 is allocated to invoice INV-2026-00412.

**StudentAccountTransactionModel.** Abebe's statement: 1. charge 8300.00, balance 8300.00. 2. discount 2000.00, balance 6300.00. 3. payment 3000.00, balance 3300.00.

## Questions to decide

1. Government-sponsored students: answered by [batch 14](BATCH_14_FINANCIAL_POLICIES_AND_COST_SHARING.md). Costs that are repaid later get no invoice.
2. Which providers come first (CBE, telebirr, other), and is checking automatic or manual?
3. Does add/drop create an extra invoice, or void and replace the first one? This design supports both.
