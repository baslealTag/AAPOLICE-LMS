# AuditLogModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `scope`, `tenantId` and `targetTenantId`

| Event | scope | tenantId | targetTenantId |
| --- | --- | --- | --- |
| AASTU registrar edits a student | `tenant` | AASTU | empty |
| Super admin suspends AASTU | `platform` | empty | AASTU |

The second event affected AASTU, but AASTU's auditors should not see it just because it is about them.

## 2. `actorId`, `actingForId` and `delegationId`

Actor is who pressed the button. Acting-for is whose authority it was. The delegation is the paper that allowed it. Without delegation, only the actor is filled.

## 3. `entityId` and `sessionId` are text

They can hold ids of any model, so there is no `ref` and `populate` does not work. Use `entityType` to know which model to load.

## 4. `occurredAt` and `createdAt`

Normally the same. They differ when an event is written later, for example from a queue. Sort by `occurredAt`.

## 5. `changedFields` holds names, not values

It says **what** changed, not from what to what. If before and after values matter, describe them in `details`.

## 6. Folder and model names differ

The folder is `Audit`, the file `AuditLogModel.js`, and the registered name `AuditLogModel`.
