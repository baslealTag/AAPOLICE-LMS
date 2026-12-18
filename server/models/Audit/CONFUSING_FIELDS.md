# AuditLogModel: fields that might confuse you

A record of who did what, when, and with what result, for tenant or platform events.

## 1. `scope` + `tenantId` + `targetTenantId`

Tenant events have `tenantId`. Platform events have `scope: platform`; if they affected a tenant, that tenant is `targetTenantId` but the event is not visible to the tenant.

## 2. `actorId` vs `actingForId` vs `delegationId`

Actor = who clicked. ActingFor = whose authority they used. Delegation = the delegation that allowed it.

## 3. `entityId` is a string

Works for any id type, so there is no ref.

## 4. `createdBy` vs `actorId`

Usually the same; `actorId` is the one to read.
