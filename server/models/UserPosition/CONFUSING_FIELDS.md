# UserPositionModel: fields that might confuse you

A staff appointment: a user holding a position in a unit, with flags for teaching and advising.

## 1. `userID`

Spelled with a capital D, unlike `userId` elsewhere.

## 2. `name` vs `officialTitle`

Name = short internal label. Official title = what is printed on documents.

## 3. `courseEligible` / `advisingEligible`

Needed before the position can get a TeachingAssignment or StudentAdvisingAssignment.

## 4. `temporaryDelegateAssigned` + `delegated_personnel`

When `yes`, `delegated_personnel` is required. For full permission delegation use the Delegation model.

## 5. `externalPersonId`

An id from an old HR system, a string despite the name.

## 6. `status: expired`

Set when `endDate` has passed.
