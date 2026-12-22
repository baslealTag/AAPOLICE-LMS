# DelegationModel

A formal, time-limited hand-over of some permissions from the holder of a position to another user, usually backed by a letter. Example: a department head on leave lets a lecturer approve add/drop requests for two weeks.

## Who uses it and when

- **The position holder or an admin** creates it and attaches the letter.
- **An authorized user** activates or rejects it.
- **Authorization middleware** checks active delegations when a user lacks a permission of their own.
- **AuditLog** records the delegation used for each action.

## Example

```js
{ fromPosition: headOfMechanical, organizationUnitId: mechanicalDept,
  delegator: drHana, delegatee: atoDawit, permissionIds: [approveAddDrop],
  startDate: "2027-03-01", endDate: "2027-03-15", status: "active",
  delegationLtr: "/uploads/letters/delegation-114.pdf" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university. |
| `fromPosition` | id of [UserPositionModel](../UserPosition/README.md) | yes |  | The appointment whose authority is handed over. |
| `organizationUnitId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) | yes |  | The unit the delegated authority covers. |
| `delegator` | id of [UserModel](../User/README.md) | yes |  | The person handing over. |
| `delegatee` | id of [UserModel](../User/README.md) | yes |  | The person receiving. |
| `permissionIds[]` | list of: id of [PermissionModel](../Permission/README.md) |  |  | Exactly which permissions move. An empty list delegates nothing. |
| `startDate` | date | yes |  | When it starts to count. |
| `endDate` | date |  |  | When it stops. Empty means until revoked. |
| `status` | `pending` \| `rejected` \| `active` \| `revoked` |  | `pending` | See Lifecycle. |
| `revokedBy` | id of [UserModel](../User/README.md) |  |  | Who ended it early. |
| `revokedAt` | date |  |  | When it was ended. |
| `revokeExplanation` | text |  |  | Why it was ended. |
| `revokingLtr` | text |  |  | Path of the uploaded revocation letter. |
| `activatedBy` | id of [UserModel](../User/README.md) |  |  | Who approved it. |
| `activatedAt` | date |  |  | When it was approved. |
| `rejectedBy` | id of [UserModel](../User/README.md) |  |  | Who refused it. |
| `rejectedAt` | date |  |  | When it was refused. |
| `rejectionExplanation` | text |  |  | Why it was refused. |
| `delegationLtr` | text |  |  | Path of the uploaded delegation letter. |
| `createdBy` | id of [UserModel](../User/README.md) | yes |  | Who entered it. May be a secretary rather than the delegator. |

## Lifecycle

| From | To | Fill in |
| --- | --- | --- |
| `pending` | `active` | `activatedBy`, `activatedAt` |
| `pending` | `rejected` | `rejectedBy`, `rejectedAt`, `rejectionExplanation` |
| `active` | `revoked` | `revokedBy`, `revokedAt`, `revokeExplanation`, optionally `revokingLtr` |

There is no `expired` status. A delegation past its `endDate` still says `active`.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `delegatee`, `status`, `startDate`, `endDate` | Lookup | The permission check: "what has been delegated to this user right now?" |
| `tenantId`, `fromPosition`, `status`, `startDate` | Lookup | History of delegations from one position. |
| `tenantId`, `organizationUnitId`, `status`, `startDate` | Lookup | History of delegations in one unit. |

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `fromPosition` | [UserPositionModel](../UserPosition/README.md) |
| `organizationUnitId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `delegator` | [UserModel](../User/README.md) |
| `delegatee` | [UserModel](../User/README.md) |
| `permissionIds[]` | [PermissionModel](../Permission/README.md) |
| `revokedBy` | [UserModel](../User/README.md) |
| `activatedBy` | [UserModel](../User/README.md) |
| `rejectedBy` | [UserModel](../User/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [AuditLogModel](../Audit/README.md) | `delegationId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- It counts only when status is `active`, `startDate` has passed, and `endDate` is empty or still ahead.
- `delegator` must currently hold `fromPosition`, and the unit must match that position.
- Nobody can delegate a permission they do not have.
- The delegatee needs an active TenantMembership.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
