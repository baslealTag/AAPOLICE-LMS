# GroupModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `lstOfPrms`

Short for "list of permissions". The same idea is called `permissionIds` in Delegation and OrganizationIntegration.

## 2. A group does not contain people

There is no member list. To see who has a group, search StaffAccess where `group` contains its id.

## 3. It has nothing to do with student groups

Class groups are StudentClassGroup and linked enrollments are StudentEnrollmentGroup. This Group is only about permissions.
