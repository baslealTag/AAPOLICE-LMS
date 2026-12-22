# PathwayChoiceWindowModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Two approval routes

`approvalWorkflowDefinitionId` answers "may we open this window?". `choiceWorkflowDefinitionId` answers "is Abebe's choice accepted?". They may have different approvers. `approvalWorkflowInstanceId` belongs to the first.

## 2. `audience` decides which field counts

| audience | Fill | Leave empty |
| --- | --- | --- |
| `cohort` | `cohortIds`, perhaps `excludedEnrollments` | `targetEnrollmentId` |
| `single_student` | `targetEnrollmentId` | `cohortIds`, `excludedEnrollments` |

The second kind is for late or medical cases.

## 3. `options[]._id` is what students choose

StudentPathwayChoice stores the option's `_id`, not the program or the pathway id. Never delete and re-add an option after publishing: it gets a new `_id`, and existing choices point to nothing.

## 4. Exclusions name an enrollment, not a student

A student with two programs can be excluded in one and still take part in the other.
