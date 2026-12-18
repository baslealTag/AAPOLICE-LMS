# OrganizationUnitModel: fields that might confuse you

A unit inside a tenant: campus, college, school, department, office.

## 1. `typeId` + `parentId`

The type (College, Department) and the unit above it. The allowed parent types come from OrganizationUnitType.

## 2. Campus is a unit

`campusId` fields elsewhere point to OrganizationUnit, not a separate campus model.

## 3. Comment says archived

The status comment mentions `archived`, but the enum is `active`/`inactive`.
