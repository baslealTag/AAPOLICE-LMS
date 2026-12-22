# RegistrationExceptionRequestModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Approved but no longer usable

After `approvedClosesAt` the status still says `approved`. Always check the date and `usage` too.

## 2. Requested dates and approved dates

Only the approved ones open anything.

## 3. Which link do I fill?

| `exceptionType` | Fill |
| --- | --- |
| `application` | only `personId`; there may be no application yet |
| `initial_registration` | `admissionApplicationId` |
| `term_registration` | `targetEnrollmentId` |

## 4. `personId` and `requestedBy`

`personId` is a Person, the one who benefits. `requestedBy` is a User, the one who typed it. With `onBehalfOf: "yes"` they are different people.

## 5. One exception, one use

Once `usage` is filled it is spent. Missing the new dates as well needs a new request.
