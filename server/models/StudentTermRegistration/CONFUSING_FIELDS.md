# StudentTermRegistrationModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. This record does not list the courses

Find them in StudentCourseRegistration, through `creditApplications[].termRegistrationId`.

## 2. Where do the courses come from?

Normally from the offerings planned for the student's `classGroupId`. If the student wants something else, they send a CourseSelectionRequest of type `custom`. Later changes are `add` and `drop` requests.

## 3. `approved` is not `registered`

Approved means someone said yes. Registered means the student has seats in the courses.

## 4. Which credit limit counts?

Always `creditLimit.effectiveMaximumCredits`. The other numbers explain how it was reached.

## 5. Why are curriculum and policy stored again here?

They are the ones in force **this term**. If the student changes program later, this term's record stays correct.

## 6. `current` is not `status`

A rejected attempt stays with `current: "no"` when a new one is made. The unique index counts only `current: "yes"`.

## 7. Old slips

`currentSlipDocumentId` is only the newest. Earlier slips are IssuedDocuments with status `superseded`.

## 8. `financialCheck` is a copy

It shows the last answer, not today's. Confirming always reads the invoices again.
