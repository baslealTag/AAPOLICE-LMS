# AdmissionApplicationModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `status`, `decision.outcome` and `decision.applicantResponse`

| Field | Who decides | Question |
| --- | --- | --- |
| `status` | system | Where is the application now? |
| `decision.outcome` | university | Do we want this person? |
| `decision.applicantResponse` | applicant | Do they want to come? |

`status: "admitted"` with `applicantResponse: "declined"` means there will be no student.

## 2. `admittedChoiceId` is not a program

It is the `_id` of an item in this application's `choices[]`. Read it with `application.choices.id(application.decision.admittedChoiceId)`.

## 3. Three different users

`applicantUserId` owns it, `submittedOnBehalfBy` is the helping staff member, and `createdBy` is whoever saved it first.

## 4. `current` is not `status`

After a second attempt, the first keeps `status: "rejected"` and becomes `current: "no"`. Lists should normally filter on `current: "yes"`.

## 5. `reviewAssignment.state: "awaiting_assignment"`

No team could take it, for example because all were paused. The system tries again; `lastFailureReason` says why. The reviewers themselves are in the WorkflowTasks.

## 6. `campaignWindowId` has no `ref`

Load the campaign, then `campaign.windows.id(campaignWindowId)`.
