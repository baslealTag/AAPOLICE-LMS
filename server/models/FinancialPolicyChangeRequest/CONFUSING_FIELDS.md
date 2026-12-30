# FinancialPolicyChangeRequestModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Rule or request?

| Question | Where |
| --- | --- |
| May students move, when, to what, and who approves? | `changeRules` in FinancialPolicyVersion, once for everyone |
| Did Hana move, from what to what, from which term? | this model, only for students who ask |

## 2. Why is the enrollment not updated on approval?

A change is often approved before its term starts, and earlier terms can still be corrected later. So billing asks "which approved request had started on the first day of this term?". `financialPolicyCode` on the enrollment stays where the student began.

## 3. `openDebt` has two moments

Before approval it is usually empty. It is filled only when the student asks for something other than the policy's rule, which makes the request an exception. On approval the final answer is saved, and a later policy version cannot change it.

## 4. Asking for an exception does not make it one

The caller sends `exception: "yes"`, but the system checks the rules. If none is broken, `no` is saved and the normal approval is enough.
