# StudentTermRegistrationModel: fields that might confuse you

One program enrollment registering for one term.

## 1. Pinned fields

`placementId`, `curriculumVersionId` and `academicPolicyVersionId` are copied when registering so the term keeps the rules that applied then.

## 2. `classGroupId`

Also the student's class membership for the term.

## 3. `creditLimit`

A snapshot. `maximumCredits` is from the policy, `approvedMaximumCredits` from an approved overload, and `effectiveMaximumCredits` is the one actually used.

## 4. `registeredCredits`

Calculated by the system from enrolled courses; do not type it in.

## 5. Normal or custom load

There is no type field here. A term registration gets the courses planned for its `classGroupId` unless the student files a CourseSelectionRequest with `requestType: custom`. Later changes are `add` or `drop` requests.

## 6. `approved` vs `registered`

`approved` = the request was approved. `registered` = courses are actually enrolled and the slip issued.

## 7. `currentSlipDocumentId`

The latest registration slip. Older slips stay in IssuedDocument with `status: superseded`.

## 8. `finalization.idempotencyKey`

A key generated once per finalization request. If the server crashes or the user clicks twice, the retry uses the same key, so the unique index stops a second Student/enrollment from being created. It is not a security token.

## 9. `current` (yes/no)

Not the same as `status`. `status` is where the record is in its life (draft, submitted...). `current` says whether this is the live attempt or an older one that a newer attempt replaced. Old attempts are kept for history with `current: "no"`; the partial unique index only counts `current: "yes"` rows.

## 10. `reviewAssignment`

Not the reviewer. It records whether the request has been put into a review queue yet: `awaiting_assignment` means no review group could take it (for example all groups paused), so the system retries later; `attempts` and `lastFailureReason` explain why. The actual reviewers are on the WorkflowInstance and WorkflowTask.

## 11. `campaignWindowId`

Has no `ref` because windows are not their own collection. It is the `_id` of one item in `RegistrationCampaign.windows[]`. Load the campaign, then `campaign.windows.id(campaignWindowId)`.
