# OrganizationModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Organization or OrganizationUnit?

Organization is the whole university (the tenant). OrganizationUnit is something inside it: a campus, college, department or office. A second campus of the same university is normally a unit, not a second Organization.

| Real thing | Model |
| --- | --- |
| AASTU | Organization |
| College of Engineering at AASTU | OrganizationUnit |
| A legally separate branch with its own students and staff | Organization with `parentOrg` |

## 2. `parentOrg` and `isBranch` say almost the same thing

`isBranch` is a yes/no copy of "has a parent", kept so branches can be listed quickly. The schema does not keep the two in step. Set both in the same save.

## 3. There is no `tenantId` here

This record **is** the tenant. Other models' `tenantId` holds this record's `_id`.

## 4. Names are not unique

The name index is only for searching. Two Organizations with the same name are accepted, so check before creating one.
