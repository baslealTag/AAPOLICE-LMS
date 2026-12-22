# WorkflowTaskModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Office, member and position

`orgunitId` is always there: the office owns the task. `assignedMembershipId` is optional: which person has it. `assignedPositionId` is the job they act in. An unassigned task is in the office inbox, not lost.

## 2. Assigned and decided can be different people

Dr. Hana may be assigned while Ato Dawit decides for her under a delegation. Then `decidedBy` is Ato Dawit. Record the delegation in AuditLog.

## 3. `reviewGroupId` has no `ref`

It is a copy of `reviewContext.reviewGroupId` on the instance and identifies a team inside a RegistrationCampaign window.

## 4. A rejected step cannot be reopened

The unique index allows one task per step, and the instance is finished. Resubmitting means a new instance with new tasks.
