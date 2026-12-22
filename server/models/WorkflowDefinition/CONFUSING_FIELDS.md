# WorkflowDefinitionModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `code` and `version`

`add_drop_approval` version 1 and version 2 are two separate records with two different ids. Other models store the id of one exact version. "The current version" is the published one with the highest number. Unlike FormDefinition, there is no link to the previous version; use the code and number.

## 2. `steps[].orgunitId` is an office

The step does not name a person. When the request reaches that step, any authorized staff member of the office can decide, unless the task is assigned to one of them. Note the spelling: `orgunitId` here, `organizationUnitId` on the definition itself.

## 3. `role` is only a label

Writing "Dean" does not limit the step to the dean. Permission is checked through StaffAccess.

## 4. Two unit fields, two meanings

`organizationUnitId` = who the route is **for**. `steps[].orgunitId` = who **approves**.

## 5. `documentRequirement` is not enforced here

The schema stores the rule. The service must refuse a decision without `decisionDocumentPath` when the rule asks for one.
