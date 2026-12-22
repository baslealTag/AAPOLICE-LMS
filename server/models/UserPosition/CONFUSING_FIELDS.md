# UserPositionModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `userID` has a capital D

Every other model writes `userId`. `UserPosition.find({ userId: x })` is wrong here; use `userID`.

## 2. `name` and `officialTitle`

`name` is the everyday label for lists ("Dept. Head"). `officialTitle` is what is printed ("Head of the Department of Electrical Engineering"). Do not print `name` on a transcript.

## 3. Covering a job is not the same as delegation

`temporaryDelegateAssigned` with `delegated_personnel` only records **who** is covering. It gives them no power. The Delegation model records which permissions they get, from when to when.

## 4. `externalId` and `externalPersonId`

In an HR file, employee E-77 may have two appointments A-10 and A-11. Then `externalPersonId` is `E-77` on both records, and `externalId` is `A-10` and `A-11`. Both are plain text, not database ids.

## 5. Teaching eligibility does not mean teaching

`courseEligible: "yes"` puts the person in the list to choose from. Someone teaches a course only when a TeachingAssignment exists.
