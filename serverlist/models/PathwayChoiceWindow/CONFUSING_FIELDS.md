# PathwayChoiceWindowModel: fields that might confuse you

A period when students choose their next program (department) and rank the options.

## 1. `audience`

`cohort` = for everyone in `cohortIds` (minus `excludedEnrollments`). `single_student` = only `targetEnrollmentId`, used for late or special cases.

## 2. `approvalWorkflowDefinitionId` vs `choiceWorkflowDefinitionId`

The first approves publishing the window. The second approves each student's choice.

## 3. `options[]._id`

Students rank options by this embedded id (`optionId` in StudentPathwayChoice).

## 4. `options[].pathwayId` and `programId`

The route and the program it leads to. `programId` is a copy for display.

## 5. `options[].capacity`

Seats for that option in this window only.
