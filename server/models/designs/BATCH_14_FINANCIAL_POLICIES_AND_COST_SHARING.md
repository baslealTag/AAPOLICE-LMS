**Purpose Of The Model (FinancialPolicyVersionModel):** is a tenant's versioned money rules: how each cost is treated, when a debt blocks registration, and which certificate a graduate with a debt receives.

**Purpose Of The Model (FinancialPolicyChangeRequestModel):** is one student's request to move to another fee program, and the record of the move when it is approved.

**Purpose Of The Model (StudentCostSharingAccountModel):** is one student's cost-sharing agreement and debt for one program enrollment.

**Purpose Of The Model (StudentServiceChoiceModel):** is a student's choice between university meals and a monthly cash allowance.

**Purpose Of The Model (StudentServiceCostModel):** is what one service cost for one student in one period, split into the government's part and the student's part.

**Purpose Of The Model (StudentAllowancePaymentModel):** is one student's cash allowance for one month, from calculation to bank transfer.

**Purpose Of The Model (CertificateDecisionModel):** is one recorded answer to "may this graduate receive this certificate?".

**Purpose Of The Model (SponsorModel):** is an organization or person that pays for students.

**Purpose Of The Model (StudentSponsorshipModel):** is one sponsor's promise to pay part of one enrollment's fees, for chosen semesters, years or dates.

# Batch 14: financial policies and cost sharing

Status: **implemented, 2026-12-29**, in the models, `services/Finance/` and `/api/finance`.
Models, in order: FinancialPolicyVersionModel -> FinancialPolicyChangeRequestModel -> StudentCostSharingAccountModel -> StudentServiceChoiceModel -> StudentServiceCostModel -> StudentAllowancePaymentModel -> CertificateDecisionModel -> SponsorModel -> StudentSponsorshipModel.

The fields are explained in each model's README. This page explains how they work together.

## Main idea

There is no `private` / `government` field anywhere. Each tenant publishes one
or more **financial policies**, and the same services read them. One university
can use both kinds at once, for example for regular and evening students.

Two kinds of debt are kept apart:

| | Payable now | Cost sharing |
| --- | --- | --- |
| Example | Term tuition of a private student | Meals of a government student |
| Recorded by | StudentInvoice | StudentCostSharingAccount |
| Statement lines | `costSharingAccountId: null` | `costSharingAccountId` = the account |
| Stops the next registration | when `priorBalance` says so | only when `requiredDuringStudy` is `yes` |
| Certificate rule | `payableDebt` | `costSharingDebt` |

## Two starting policies

These are examples, not built-in values. Prices are in the price list.

| Rule | Private | Government |
| --- | --- | --- |
| tuition | pay_now, 100% | cost_sharing, 15% |
| meal, housing | pay_now, 100% | cost_sharing, 100% |
| sponsorship | not_required | approved_agreement |
| priorBalance | previous_terms | ignore |
| currentTermPayment | not_required, minimum_percent, first_installment or full | not_required |
| mealAllowance | no | yes |
| debtRules.scope | student | student or enrollment |
| officialTranscript | requires_settlement or allow | requires_settlement |
| payableDebt | block | block |
| costSharingDebt | block | temporary_certificate |

The 15% and 100% shares follow [Addis Ababa University's published
rules](https://www.aau.edu.et/student-life/cost-sharing/), which also lower the
tuition share for a small credit load. `loadBands` stores those steps. Finance
must confirm the values before publishing; `legalBasis` records the source.

## How the policy is found

1. The last approved FinancialPolicyChangeRequest of the enrollment that has started, otherwise `StudentProgramEnrollment.financialPolicyCode`, when one is set.
2. Otherwise the published, `automatic` policy whose scope fits. The most specific one wins.
3. In a family, the newest version that is valid on that day.

If two families fit equally well, the answer is an error. The system does not
guess. A term keeps the policy and price list it was first charged with.

## How it works

### Term registration

1. `POST /term-registrations/:id/charges` issues the invoice for an `approved` registration, so the student can pay.
2. `POST /term-registrations/:id/confirm` checks, in one transaction: earlier balance, cost-sharing agreement, holds, and the required part of this term.
3. If something is missing, the registration stays `approved` and the reasons are saved in `financialCheck`. Otherwise it becomes `registered`, and the cost-sharing costs are recorded.
4. After add/drop, call `charges` again. The old invoice is voided, a new one replaces it, and money already paid moves to the new one.

Only confirmed payments count. Staff with `waive_registration_payment` can let a
student through with a reason, only when the policy has `waiverAllowed: "yes"`.
A waiver never replaces a missing agreement or an office's hold.

### Changing the fee program

A student can move from cost sharing to normal payment, or back, but only with
a new term. The rules belong to the organization and the request to the student:

| Question | Where |
| --- | --- |
| Is a change allowed, and from when? | `changeRules.allowedAt`: `new_term`, `new_year` (first term of an academic year) or `not_allowed` |
| To which programs? | `changeRules.allowedPolicyCodes` |
| Until when may one ask? | `changeRules.requestDaysBefore` |
| What happens to the old debt? | `changeRules.openDebt` |
| Who approves? | `changeRules.approval` |
| May a student ask for an exception? | `changeRules.exceptionAllowed` |
| Which student moved, from what to what, and when? | FinancialPolicyChangeRequest |

The rules are read from the policy the student is leaving.

1. `POST /policy-changes` names the enrollment, the first term, the new policy and the reason.
2. `POST /policy-changes/:id/decision` approves or rejects it. Every check runs again.
3. The student may register for that term before it starts. It is billed under the new policy.

`GET /policy-changes?status=submitted` lists the requests that wait for a decision.

**Exceptions.** A request outside the rules is refused, unless it is sent with
`exception: "yes"` and the policy has `exceptionAllowed: "yes"`. It then records
the rules it breaks in `brokenRules`, and only staff with
`approve_senior_policy_changes` can approve it. To keep an old debt although the
policy says `pay_first`, the request also names `openDebt: "keep_as_debt"`. An
exception never starts inside a charged term.

The change is refused when the student is already charged or registered in that
term or a later one. Until then an approved change can still be cancelled.

- **Earlier terms** keep their policy, also when add/drop comes later.
- **The old cost-sharing debt** follows `changeRules.openDebt` of the policy being left. `keep_as_debt`: it is repaid after study. `pay_first`: no term under the new policy is confirmed until the debt is paid. The rule is copied to the request when it is approved, so a later policy version cannot change the deal. Either way, the old policy still decides about certificates and transcripts.
- **Meal cash** chosen under the old policy stops when the new one has none.
- **Moving into cost sharing** also needs an approved agreement before the term is confirmed.

### Meals, dormitory and meal cash

`POST /service-costs/record-month` records one month of a term. It is safe to
run again.

- **Dormitory:** students with a checked-in HousingAllocation.
- **Cafeteria:** students whose choice is `in_kind`.
- **Cash (nonCafe students):** students whose approved choice is `nonCafe`. This creates an allowance to approve and pay. Its cost counts only when it is paid, so a failed transfer creates no debt.

Cafeteria and cash share one `periodKey`, and a unique index allows one live
record for each, so a month can never have both.

Terms decide the months: days outside a term, such as a break, are not paid.
Somebody in two programs eats and sleeps once, so the second one is skipped.

### Sponsors

1. Finance creates a Sponsor, then one request for 1 to 200 enrollments. It names the percent for each fee category, and either semesters, academic years or dates.
2. An authorized person approves it. All sponsors of a student together cannot pass 100% of a category in the same term.
3. Every new bill is split. The student's invoice shows the full price and the sponsor's part as a discount. The sponsor gets its own invoice for that part.
4. The student is checked only for the student's part. Late payment by the sponsor does not block the student, unless the policy has `sponsorInvoices: "count"`.
5. One transfer for many students is one Payment. Finance divides it with `allocations`, and each part posts its own ledger line. Money that is left stays with the sponsor.

Percentages are taken after government funding. A maximum can be set per term,
per year or in total. Approving or ending a sponsorship bills the affected terms
again. `billing: "discount_only"` is for the institution's own scholarship.

| 10000.00 tuition + 200.00 registration | Student | Sponsor |
| --- | --- | --- |
| 100% of tuition | 200.00 | 10000.00 |
| 25% of tuition | 7700.00 | 2500.00 |
| 10% of tuition | 9200.00 | 1000.00 |

### Repayment and corrections

- A repayment is a Payment with `costSharingAccountId`. An employer can repay several graduates with one Payment and `allocations`.
- A debt from before this system is entered once as `opening_balance`.
- A waiver or adjustment is one ledger line with a reason.
- A mistake is reversed with an opposite line. Ledger lines are never changed.

### Certificates

`POST /graduation-applications/:id/certificates` keeps two questions apart:

1. **Academic:** the degree audit is `eligible` and the application is approved.
2. **Financial:** `certificateRules` and the two balances.

| Debt rule | Debt is open | Debt is settled |
| --- | --- | --- |
| `block` | no certificate | final |
| `temporary_certificate` | temporary | final |
| `ignore` | final | final |

With `officialTranscript: "requires_settlement"` an official transcript also
waits for these debts. The document service must ask
`GET /enrollments/:id/transcript-clearance` first. [Hawassa
University](https://hu.edu.et/index.php/services/official-transcript), for
example, asks for settlement before an official transcript.

The final certificate replaces the temporary one. Every new answer, refusals
included, is a CertificateDecision with the balances and the policy version.

## Safety

- Each posting raises `Student.financialRevision` first, so two postings for one student cannot run together.
- Payments and manual entries need an `Idempotency-Key`. Invoices and monthly costs have their own keys.
- Totals sent by a client are ignored. Amounts come from the published price list.
- Every record is read together with the `tenantId` of the session. Another tenant's id gives `404`.
- Amounts are `Decimal128` in the database and whole cents in the services.
- Changes are written to AuditLog in the same transaction.

## Example

Prices are invented. Hana has 18 credits and a semester of five months. After
two months she chooses cash.

| Cost | Full cost | Government | Student |
| --- | --- | --- | --- |
| Tuition | 20000.00 | 17000.00 | 3000.00 |
| Dormitory, 5 x 300.00 | 1500.00 | 0.00 | 1500.00 |
| Cafeteria, 2 x 1500.00 | 3000.00 | 0.00 | 3000.00 |
| Meal cash, 3 x 1500.00 | 4500.00 | 0.00 | 4500.00 |
| **Semester 1** | **29000.00** | **17000.00** | **12000.00** |

If the policy says the meal cash is not recoverable, the last line moves to the
government's part and Hana owes 7500.00.

## Not built yet

- Sign-in. The routes answer `401` until it exists.
- Course seats, prerequisites and StudentCourseRegistration records. `confirm` does the financial step only.
- The PDF and QR code of a certificate, and issuing transcripts.
- Paying unspent sponsor money back.
- Refunds, late fees and the refund rules after a withdrawal.
- Automatic checking with a bank or telebirr.
- An approval workflow for policies and waivers. Permissions protect them today.
- A timer for the monthly run. Someone must call it, and before certificates are issued.

## Questions to decide

1. Is the meal cash also a debt that the graduate repays? `mealAllowanceRecoverable` must be answered before such a policy is published. Addis Ababa University says students bear 100% of food cost and counts cash as a benefit, which points to `yes`.
2. Does the debt carry interest or a service charge after graduation? Not built, because no official rate was found.
3. May a graduate receive the final certificate while repaying by salary? Then use `costSharingDebt: "ignore"`. Check it against [Regulation 154/2008](https://justice.gov.et/en/law/higher-education-cost-sharing-council-of-ministers-regulation-council-of-ministers-regulation-no-154-2008/), whose text is a scan that could not be read here.
4. May a student change the fee program with every new term, or only with a new year? The default is `new_term`. Must the old debt be paid first? `openDebt` decides; the default is `keep_as_debt`. Until which day may one ask, and are exceptions possible? The defaults are no last day and no exceptions.
