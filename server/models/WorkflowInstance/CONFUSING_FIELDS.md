# WorkflowInstanceModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `subjectType` and `subjectId`

Together they say what is being approved. Because any model can be a subject, `subjectId` is text with no `ref`, and `populate` does not work. The subject usually points back with its own `workflowInstanceId`.

## 2. `reviewContext` is empty most of the time

Only campaign requests use it. `campaignWindowId` and `reviewGroupId` are ids of items **inside** the RegistrationCampaign document. Load the campaign, then find the window, then the team.

## 3. Definition, instance, task

| Model | Example |
| --- | --- |
| WorkflowDefinition | The route "department, then registrar" |
| WorkflowInstance | Abebe's request travelling that route |
| WorkflowTask | "Department: decide on Abebe's request" |

## 4. `currentStep` holds a step number, not a position

If steps are numbered 10 and 20, `currentStep` is 10 and then 20.

## 5. `revision` and versions

`revision` belongs to this running request and has nothing to do with `WorkflowDefinition.version`.
