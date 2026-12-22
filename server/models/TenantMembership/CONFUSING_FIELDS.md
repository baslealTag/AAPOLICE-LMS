# TenantMembershipModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Membership, StaffAccess and UserPosition are three different things

| Model | Question it answers |
| --- | --- |
| TenantMembership | May this account enter this university at all? |
| StaffAccess | What may it do as staff? |
| UserPosition | What job does the person hold? |

A membership alone gives no staff permission. A job alone gives no login access.

## 2. `studentId` can be filled for a staff member

A lecturer doing a PhD in the same university has one membership with `studentId` set, plus StaffAccess for the staff side. There is only one membership per user and tenant.

## 3. `status` and the dates both count

An `active` membership whose `validUntil` has passed must be refused. The status does not change by itself.
