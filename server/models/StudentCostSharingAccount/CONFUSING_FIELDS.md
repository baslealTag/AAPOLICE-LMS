# StudentCostSharingAccountModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `serviceCost` is not the debt

Hana's services cost 29000.00, but she owes 12000.00. The government paid the other 17000.00.

## 2. Why is this debt not on the ordinary account?

An unpaid invoice can block the next registration. This debt normally cannot, so the two balances are kept apart.

## 3. `dueAt` does not block anything

It is the date repayment is expected. The certificate rules look at the balance.
