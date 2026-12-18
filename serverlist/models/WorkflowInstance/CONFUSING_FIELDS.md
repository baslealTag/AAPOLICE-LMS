# WorkflowInstanceModel: fields that might confuse you

One running approval for one record, following a workflow definition.

## 1. `subjectType` + `subjectId`

What is being approved (for example `CourseSelectionRequest` + its id). `subjectId` is a string so there is no ref.

## 2. `reviewContext`

Only for registration campaign requests: which campaign, window and review group it was routed to. Window and group ids have no ref.

## 3. `idempotencyKey`

Prevents two instances for the same request.

## 4. `currentStep` vs tasks

`currentStep` is the active step; the decisions are in WorkflowTask.

## 5. `revision`

Counts how many times the instance was restarted or changed.
