# StudentAllowancePaymentModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. An unpaid allowance is not a debt

The debt starts only at `paid`, and only when the policy says the cash is recoverable.

## 2. `payoutAccount.provider` and `provider`

The first is where the money should go. The second is the bank that sent it.

## 3. `failed` and `returned`

`failed`: the money never left. `returned`: it was paid, then came back.
