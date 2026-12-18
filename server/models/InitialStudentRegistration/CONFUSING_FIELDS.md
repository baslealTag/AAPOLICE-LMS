# InitialStudentRegistrationModel: fields that might confuse you

An admitted applicant completing first registration.

## 1. Why it is separate from AdmissionApplication

Admission (we accept you) and registration (you showed up, verified identity, completed steps) are different events. Someone can be admitted and never register.

## 2. `placement`

The academic place the student is registering into, copied from the admitted choice, plus the curriculum, policy and pathway versions resolved at approval. These are copied into the new enrollment so later policy changes do not change them.

## 3. `result`

The records that finalization created or linked: Student, StudentIdentifier, enrollment, placement, membership. Empty until `status` is `completed`.

## 4. `result.reusedStudent`

`yes` when the person was already a student in this tenant (for example a second degree), so the existing Student was linked instead of creating a new one.

## 5. `steps[]` vs workflow

`steps` are practical checklist items (document check, photo). The approval itself is the WorkflowInstance in `workflowInstanceId`.

## 6. `identityVerification.status` vs `status`

The first is only about identity checking; the second is the whole registration.

## 7. `finalization.idempotencyKey`

A key generated once per finalization request. If the server crashes or the user clicks twice, the retry uses the same key, so the unique index stops a second Student/enrollment from being created. It is not a security token.

## 8. `current` (yes/no)

Not the same as `status`. `status` is where the record is in its life (draft, submitted...). `current` says whether this is the live attempt or an older one that a newer attempt replaced. Old attempts are kept for history with `current: "no"`; the partial unique index only counts `current: "yes"` rows.

## 9. `reviewAssignment`

Not the reviewer. It records whether the request has been put into a review queue yet: `awaiting_assignment` means no review group could take it (for example all groups paused), so the system retries later; `attempts` and `lastFailureReason` explain why. The actual reviewers are on the WorkflowInstance and WorkflowTask.

## 10. `campaignWindowId`

Has no `ref` because windows are not their own collection. It is the `_id` of one item in `RegistrationCampaign.windows[]`. Load the campaign, then `campaign.windows.id(campaignWindowId)`.
