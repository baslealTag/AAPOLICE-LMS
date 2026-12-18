# WorkflowTaskModel: fields that might confuse you

One step of a workflow instance waiting for, or holding, an approver's decision.

## 1. `orgunitId` vs `assignedMembershipId` / `assignedPositionId`

The unit owns the task. The assigned fields are filled only if it was given to a specific person or position.

## 2. `reviewGroupId`

Copied from the instance so a review group's inbox can be queried directly; no ref.

## 3. `decisionDocumentPath`

Required or not depending on the step's `documentRequirement`.

## 4. One task per step

Unique on `{tenantId, instanceId, step}`.
