# WorkflowDefinitionModel: fields that might confuse you

One version of an approval process: the ordered steps and which unit approves each step.

## 1. `code` + `version` + `previousVersionId`

`code` names the family (all versions of the same workflow); `version` is 1, 2, 3... and every version is its own document. `previousVersionId` points to the version it replaced. Other records pin the exact version `_id`, so editing an active version would change history; create a new version instead.

## 2. `steps[].step`

The order of the step. Tasks copy this number.

## 3. `steps[].orgunitId`

The unit that approves, not a person. Any authorized staff of that unit can decide.

## 4. `documentRequirement`

When an approver must upload a document: never, on approval, on rejection, or always.

## 5. Unit override

A definition with `organizationUnitId` overrides the tenant-wide one for that unit.
