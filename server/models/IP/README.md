# IPModel

An allow or block rule for one network address in one university.

## Who uses it and when

- **Tenant admin or security staff** add and revoke rules.
- **Request middleware** looks up the caller's address before continuing.

## Example

```js
{ address: "10.0.5.20", action: "deny", reason: "Repeated password guessing",
  status: "active", validUntil: "2027-01-31" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university the rule applies to. |
| `address` | text |  |  | The network address. |
| `action` | text |  | `deny` | What to do with it. Intended values: deny, allow. The schema accepts any text. |
| `reason` | text |  |  | Why the rule exists. |
| `status` | `active` \| `revoked` |  | `active` | `revoked` rules are ignored. |
| `validFrom` | date |  | now | When the rule starts. |
| `validUntil` | date |  |  | When it ends. Empty means until revoked. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Lifecycle

`active` → `revoked`. Because the address is unique, blocking the same address again means setting the old rule back to `active`.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `address` | **Unique** | One rule per address in a university. To switch from deny to allow, edit the rule. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

No other model points to this one.

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- A rule applies only when `active` and inside its dates.
- The schema does not check that `address` is a real address, or support ranges. Store one consistent format.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
