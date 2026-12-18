# OrganizationModel: fields that might confuse you

A tenant: an institution using the system (for example AASTU), optionally a branch of a parent organization.

## 1. `parentOrg` + `isBranch`

A branch is an Organization with a parent. `isBranch` repeats that as a yes/no flag.

## 2. Organization vs OrganizationUnit

Organization = tenant. Units are departments/colleges inside it.
