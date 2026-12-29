# StudentSponsorshipModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Percent of what?

Of the student's part. Tuition 10000.00 at 25 percent: the sponsor owes 2500.00 and the student 7500.00.

## 2. `maximumPer`

With 30000.00 per `year`, a first semester of 20000.00 leaves 10000.00 for the second.

## 3. `years` or `dates`

`years` follows the academic calendar, also when a term's dates change. `dates` looks only at the day a term starts.

## 4. A term is covered completely or not at all

What counts is the term, or its start day. A sponsorship cannot begin in the middle of a semester.

## 5. The sponsor pays late

The student is not blocked, unless the policy has `debtRules.sponsorInvoices: "count"`.
