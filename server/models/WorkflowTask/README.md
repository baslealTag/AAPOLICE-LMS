# WorkflowTaskModel

One office's part in a running approval: who should decide a given step, and what they decided. It is what appears in a staff member's inbox.

## Who uses it and when

- **The workflow service** creates it when a request reaches a step.
- **Staff of the office** see it, take it, and approve or reject.
- **The student** sees the reason when it is rejected.

## Example

```js
{ instanceId: abebeAddDrop, step: 1, orgunitId: mechanicalDept, assignedMembershipId: drHanaMember,
  status: "approved", decidedBy: drHanaUser, decidedAt: "2026-10-03T09:20Z" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university. |
| `instanceId` | id of [WorkflowInstanceModel](../WorkflowInstance/README.md) |  |  | The running approval it belongs to. |
| `step` | number |  |  | Step number, copied from the definition. |
| `orgunitId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Office responsible. |
| `assignedMembershipId` | id of [TenantMembershipModel](../TenantMembership/README.md) |  |  | The person chosen to decide, if one was chosen. |
| `reviewGroupId` | id (no `ref`) |  |  | Campaign reviewing team, copied from the instance so the team's inbox can be searched quickly. |
| `assignedPositionId` | id of [UserPositionModel](../UserPosition/README.md) |  |  | The appointment under which that person acts. |
| `status` | `pending` \| `approved` \| `rejected` |  | `pending` | `pending`, `approved` or `rejected`. |
| `decidedBy` | id of [UserModel](../User/README.md) |  |  | Account that made the decision. |
| `decidedAt` | date |  |  | When. |
| `reason` | Amharic + English text |  |  | Explanation, mainly for rejections. |
| `decisionDocumentPath` | text |  |  | Path of the uploaded document supporting the decision. |
| `dueAt` | date |  |  | Deadline for deciding. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Lifecycle

`pending` → `approved` or `rejected`, once. Then the service either creates the next step's task, or finishes the instance.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `instanceId`, `step` | **Unique** | One task per step of a request. |
| `tenantId`, `assignedMembershipId`, `status`, `dueAt` | Lookup | My inbox, most urgent first. |
| `tenantId`, `orgunitId`, `status`, `dueAt` | Lookup | The office's inbox, most urgent first. |
| `tenantId`, `reviewGroupId`, `orgunitId`, `status`, `assignedMembershipId`, `dueAt` | Lookup | A campaign team's inbox, including tasks nobody has taken yet. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `instanceId` | [WorkflowInstanceModel](../WorkflowInstance/README.md) |
| `orgunitId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `assignedMembershipId` | [TenantMembershipModel](../TenantMembership/README.md) |
| `assignedPositionId` | [UserPositionModel](../UserPosition/README.md) |
| `decidedBy` | [UserModel](../User/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Ids without a `ref`** (`populate` does not work on these; the field tables say what each one identifies): `reviewGroupId`.

No other model points to this one.

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Only an authorized member of `orgunitId`, or someone with a valid Delegation, may decide.
- When the step's `documentRequirement` applies, `decisionDocumentPath` must be filled.
- Nothing happens automatically when `dueAt` passes.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
