# RegistrationCampaignModel: fields that might confuse you

A registration event for a term or intake, with its windows (application, registration, course selection, add/drop), audience and review routing.

## 1. `purpose` on campaign vs window

Campaign `purpose` is `initial` (new students) or `periodic` (current students). Each window has its own purpose (application, term_registration, add_drop...).

## 2. `windows[]._id`

Other models point to a window with `campaignWindowId` (no ref).

## 3. `opensAt` inclusive, `closesAt` exclusive

Stored in UTC.

## 4. `reviewAssignment.mode`

`direct` = one workflow for everyone; `balanced_groups` = spread requests across review groups; `assigned_advisor` = send to the student's advisor.

## 5. `nextSequenceNumber`

A system counter for balanced assignment; never edit it.

## 6. `acceptNewAssignments`

Pausing a group stops new requests going to it but keeps existing ones.

## 7. `approvalWorkflow...` vs review workflows

The approval workflow is for publishing the campaign; review workflows are for each student's request.

## 8. Empty scope arrays

Mean "everyone" for that dimension.

## 9. `code` + `version` + `previousVersionId`

`code` names the family (all versions of the same campaign); `version` is 1, 2, 3... and every version is its own document. `previousVersionId` points to the version it replaced. Other records pin the exact version `_id`, so editing an active version would change history; create a new version instead.

## 10. `sourceSystem` / `externalId` / `importBatchId`

Only filled for records that came from an import or an old system. A normal record created in the app leaves them empty. The partial unique index only checks rows where both strings exist.
