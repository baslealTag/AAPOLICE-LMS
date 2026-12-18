# StaffAccessModel: fields that might confuse you

Gives a tenant member staff permissions, through a group plus extra or removed permissions, optionally limited to a unit.

## 1. `group` + `addPrms` + `restrictedPrms`

Effective permissions = the group's permissions, plus `addPrms`, minus `restrictedPrms`.

## 2. `organizationUnitId` + `includeDescendants`

Limits the access to one unit; with `includeDescendants: true` it also covers units below it. Empty unit means the whole tenant.

## 3. `includeDescendants` is a Boolean

Unlike the yes/no strings elsewhere.
