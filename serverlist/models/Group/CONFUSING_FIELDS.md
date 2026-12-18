# GroupModel: fields that might confuse you

A named permission group (role) that bundles permissions.

## 1. `lstOfPrms`

Short for "list of permissions".

## 2. No tenant in indexes

Indexes ignore `tenantId`, so listing groups per tenant is not indexed.

## 3. Group vs StaffAccess

A group is only a bundle of permissions. StaffAccess gives the group to a person.
