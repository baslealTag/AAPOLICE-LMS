# OrganizationIntegrationModel

A tenant's connection to one outside system, such as a ministry portal or payment provider. It says where the system is, which permissions it has, and where its secret is kept. The secret itself is never stored here.

## Who uses it and when

- **Tenant or platform admin** registers the integration, then activates it.
- **Integration services** look it up by `code` before calling out, or match an incoming API key against `apiKeyHash`.

## Example

```js
{ code: "moe-portal", provider: "Ministry of Education", endpoint: "https://moe.example/api",
  secretReference: "vault://aastu/moe-portal", permissionIds: [readStudentsId],
  status: "active", expiresAt: "2027-09-11" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `code` | text (lowercased) |  |  | Short stable key used by code to find the integration. |
| `provider` | text |  |  | Name of the outside system or company. |
| `endpoint` | text |  |  | Address to call for outgoing requests. |
| `secretReference` | text (hidden from queries by default) |  |  | Pointer to the secret in a secrets manager, for calls **we** make. |
| `apiKeyHash` | text (hidden from queries by default) |  |  | Hash of the API key the outside system sends, for calls **they** make to us. |
| `permissionIds[]` | list of: id of [PermissionModel](../Permission/README.md) |  |  | What the outside system may do in this tenant. An empty list means nothing. |
| `status` | `disabled` \| `active` \| `revoked` |  | `disabled` | `disabled` (default) does nothing yet, `active` works, `revoked` is permanently switched off. |
| `expiresAt` | date |  |  | Date the access stops being valid. The record is not deleted automatically. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Lifecycle

`disabled` → `active` once tested. `active` → `disabled` for a pause. `active` → `revoked` when the agreement ends or a key leaks; create a new integration instead of reviving a revoked one.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `code` | **Unique** | Within one tenant, no two records may have the same `code`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `permissionIds[]` | [PermissionModel](../Permission/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

No other model points to this one.

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Treat an integration as usable only when `status` is `active` **and** `expiresAt` is empty or in the future.
- Never write a real key or password in any field.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
