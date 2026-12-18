# RegistrationExceptionRequestModel: fields that might confuse you

A late opportunity for one named person in one missed window.

## 1. No `expired` status

Expiry is calculated: an `approved` exception works only while now is between `approvedOpensAt` (included) and `approvedClosesAt` (not included). After that it is still `approved` in the database but grants nothing.

## 2. `requested*` vs `approved*` dates

The person asks for dates; the approver can grant shorter ones. Only the `approved*` dates count.

## 3. `exceptionType`

Must match the purpose of the missed window. `term_registration` exceptions can be stored now but are only used once term registration is running.

## 4. `admissionApplicationId` vs `targetEnrollmentId`

Only one is used, depending on the type: the application for an initial registration, the program enrollment for a term registration.

## 5. `onBehalfOf` vs `requestedBy`

`requestedBy` is who filed it. `onBehalfOf: yes` says staff filed it for someone who could not.

## 6. `usage`

Which record the exception was used to create (subjectType + subjectId). Set once; one exception opens one submission.

## 7. `campaignWindowId`

Has no `ref` because windows are not their own collection. It is the `_id` of one item in `RegistrationCampaign.windows[]`. Load the campaign, then `campaign.windows.id(campaignWindowId)`.
