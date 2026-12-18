# OrganizationUnitTypeModel: fields that might confuse you

A type of organization unit (Campus, College, Department...) and which parent types it may sit under.

## 1. `allowedParentTypeIds`

Which types a unit of this type may sit under (Department under College).

## 2. Empty `allowedParentTypeIds`

Usually means a top-level type such as Campus.
