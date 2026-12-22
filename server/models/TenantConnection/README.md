# TenantConnectionModel

An agreement between two universities to share specific data, such as letting one read the other's course list. One side asks, the other approves, and only the listed scopes are shared.

## Who uses it and when

- **An admin of the requesting tenant** creates the request.
- **An admin of the target tenant** approves or refuses it.
- **Cross-tenant services** check for an active connection with the right scope before returning another tenant's data.

## Example

```js
// AASTU asks AAU for permission to read its courses
{ requesterTenantId: aastu, targetTenantId: aau, code: "aau-course-catalog",
  scopes: ["courses:read"], status: "active",
  requestedBy: aastuAdmin, approvedByTarget: aauAdmin, approvedAt: "2026-10-02" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `requesterTenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | University that asked for access. |
| `targetTenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | University that owns the data and must approve. |
| `code` | text (lowercased) | yes |  | Short key naming this agreement. |
| `scopes[]` | list of: `courses:read` \| `course_offerings:read` \| `enrollments:share` \| `users:lookup` |  |  | Exactly what may be shared. `courses:read` = course catalog, `course_offerings:read` = running courses, `enrollments:share` = enrollment data, `users:lookup` = finding a person. |
| `status` | `pending` \| `active` \| `suspended` \| `revoked` \| `expired` |  | `pending` | See Lifecycle. |
| `requestedBy` | id of [UserModel](../User/README.md) | yes |  | User in the requesting tenant who asked. |
| `approvedByTarget` | id of [UserModel](../User/README.md) |  |  | User in the target tenant who approved. |
| `approvedAt` | date |  |  | When it was approved. |
| `validFrom` | date |  |  | First moment the agreement applies. |
| `validUntil` | date |  |  | Last moment it applies. Empty means open-ended. |
| `secretReference` | text (hidden from queries by default) |  |  | Pointer to credentials in a secrets manager, if the connection needs any. Never the secret itself. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Lifecycle

| Status | Meaning |
| --- | --- |
| `pending` | Requested, not approved. Shares nothing. |
| `active` | Approved by the target and usable within its dates. |
| `suspended` | Paused; can become active again. |
| `revoked` | Ended by a decision. |
| `expired` | Ended because `validUntil` passed. A job or controller must set this; it does not happen by itself. |

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `requesterTenantId`, `targetTenantId`, `code` | **Unique** | Across the whole database, no two records may have the same `requesterTenantId` + `targetTenantId` + `code`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `requesterTenantId` | [OrganizationModel](../Organization/README.md) |
| `targetTenantId` | [OrganizationModel](../Organization/README.md) |
| `requestedBy` | [UserModel](../User/README.md) |
| `approvedByTarget` | [UserModel](../User/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

No other model points to this one.

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Only a user of `targetTenantId` may approve, and `approvedByTarget` and `approvedAt` are filled together.
- The two tenants must differ.
- Check status, dates **and** scope on every cross-tenant read.

## Known gaps in the current code

- TenantConnectionModel is not listed in `models/index.js`. Code that only loads the catalog will not know this model, and its indexes will not be created with the others. Require the file directly or add it to the index.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
