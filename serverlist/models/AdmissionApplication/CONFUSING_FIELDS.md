# AdmissionApplicationModel: fields that might confuse you

One person's application to one initial campaign window.

## 1. `status` vs `decision.outcome`

`status` is the application's overall state (draft, under_review, admitted...). `decision.outcome` is the admission result itself (none, admitted, waitlisted, rejected) with who decided and when. They move together, but `decision` holds the details.

## 2. `decision.admittedChoiceId`

Has no `ref`. It is the `_id` of one item in this application's own `choices[]`, which says which choice (program/mode/campus) the applicant was admitted to.

## 3. `decision.applicantResponse`

Admission is an offer. The applicant still has to accept it (`accepted`) before initial registration can start.

## 4. `choices[].preference`

The applicant's rank: 1 = first choice. It is not a priority or score set by staff.

## 5. `applicantUserId` vs `submittedOnBehalfBy` vs `createdBy`

`applicantUserId` owns the application. `submittedOnBehalfBy` is set only when staff filed it for the applicant. `createdBy` is whoever created the row.

## 6. `current` (yes/no)

Not the same as `status`. `status` is where the record is in its life (draft, submitted...). `current` says whether this is the live attempt or an older one that a newer attempt replaced. Old attempts are kept for history with `current: "no"`; the partial unique index only counts `current: "yes"` rows.

## 7. `reviewAssignment`

Not the reviewer. It records whether the request has been put into a review queue yet: `awaiting_assignment` means no review group could take it (for example all groups paused), so the system retries later; `attempts` and `lastFailureReason` explain why. The actual reviewers are on the WorkflowInstance and WorkflowTask.

## 8. `campaignWindowId`

Has no `ref` because windows are not their own collection. It is the `_id` of one item in `RegistrationCampaign.windows[]`. Load the campaign, then `campaign.windows.id(campaignWindowId)`.

## 9. `registrationExceptionRequestId`

Empty for normal applications. Set only when the person applied after the window closed through an approved exception.

## 10. `sourceSystem` / `externalId` / `importBatchId`

Only for records that came from a bulk import or an old system. Normal records leave them empty.
