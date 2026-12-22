# AuditLogModel

A permanent record of who did what, to which record, when, and whether it worked. The folder is called `Audit`; the model is AuditLogModel.

## Who uses it and when

- **Services** write one entry for each important change or refused attempt.
- **Tenant auditors** read their own university's entries; **platform staff** read platform entries.

## Example

```js
// Ato Dawit approves an add/drop while covering for Dr. Hana
{ scope: "tenant", tenantId: aastu, actorId: atoDawit, actingForId: drHana, delegationId: delegation114,
  portal: "staff", module: "registration", action: "approve_add_drop",
  entityType: "CourseSelectionRequest", entityId: "665f…", outcome: "success",
  changedFields: ["status"], details: "Approved add/drop request of ETS0123/15" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `scope` | `tenant` \| `platform` |  | `tenant` | `tenant` for events inside a university, `platform` for events by platform staff. |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university whose log this is. Filled for tenant events. |
| `targetTenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university affected by a **platform** event. |
| `actorId` | id of [UserModel](../User/README.md) |  |  | The account that did it. Empty for automatic jobs. |
| `actorType` | text |  | `user` | Kind of actor. Intended values: user, system, integration. Any text is accepted. |
| `actingForId` | id of [UserModel](../User/README.md) |  |  | Whose authority was used, when acting under a delegation. |
| `delegationId` | id of [DelegationModel](../Delegation/README.md) |  |  | The delegation that allowed it. |
| `portal` | text |  | `system` | Where it was done. Intended values: student, staff, system. Any text is accepted. |
| `action` | text |  |  | What was done, as a short key. |
| `module` | text |  |  | Area of the system, such as registration or grading. |
| `entityType` | text |  |  | Kind of record affected, usually its model name. |
| `entityId` | text |  |  | Id of the affected record, stored as text. |
| `outcome` | text |  | `success` | Intended values: success, failure, denied. Any text is accepted. |
| `requestId` | text |  |  | Ties together all entries from one web request. |
| `sessionId` | text |  |  | The session's public id, as text. |
| `requestPath` | text |  |  | Address that was called. |
| `httpMethod` | text |  |  | GET, POST and so on. |
| `ipAddress` | text |  |  | Caller's real network address. |
| `reason` | text |  |  | Reason given by the person, when one is asked for. |
| `changedFields[]` | list of: text |  |  | Names of the fields that changed. |
| `details` | text | yes |  | Readable description of the event. The only required field. |
| `occurredAt` | date |  | now | When it happened. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | Usually the same as `actorId`; read `actorId`. |

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `scope`, `tenantId`, `occurredAt` | Lookup | A university's log, newest first. |
| `scope`, `tenantId`, `entityType`, `entityId`, `occurredAt` | Lookup | History of one record, newest first. |
| `scope`, `targetTenantId`, `occurredAt` | Lookup | Platform events that affected one university. |
| `scope`, `occurredAt` | Lookup | The whole platform log, newest first. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `targetTenantId` | [OrganizationModel](../Organization/README.md) |
| `actorId` | [UserModel](../User/README.md) |
| `actingForId` | [UserModel](../User/README.md) |
| `delegationId` | [DelegationModel](../Delegation/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

No other model points to this one.

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Only ever add entries. The schema does not prevent updates or deletes, so expose no route for them.
- Do not put passwords, tokens or full personal data in `details`.
- Tenant screens must filter on `scope: "tenant"` **and** their own `tenantId`.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
