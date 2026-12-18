# TenantMembershipModel: fields that might confuse you

Says a user belongs to a tenant, and (for students) which Student record they are.

## 1. `studentId`

Filled only for students. Staff memberships leave it empty; staff rights come from StaffAccess.

## 2. Membership vs User

A User can have memberships in several tenants. Most tenant-level records point to the membership.
