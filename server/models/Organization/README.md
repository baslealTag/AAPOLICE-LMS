# OrganizationModel

A tenant: one institution using the system, for example AASTU. Every university's data is kept apart by pointing each record at its Organization through `tenantId`. An Organization can also be a branch of another Organization.

## Who uses it and when

- **Platform super admin** creates an Organization when a new university joins, and deactivates it when it leaves.
- **Every controller** reads the tenant from the signed-in session and adds it to each query. Storing `tenantId` on a record does not filter anything by itself.

## Example

```js
{ name: { en: "Addis Ababa Science and Technology University", am: "አዲስ አበባ ሳይንስና ቴክኖሎጂ ዩኒቨርሲቲ" },
  parentOrg: null, isBranch: "no", status: "active", createdBy: superAdminUserId }
```
Mechanical Engineering is **not** an Organization. It is an OrganizationUnit whose `tenantId` is AASTU.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `name` | Amharic + English text | yes |  | Official name of the institution. |
| `parentOrg` | id of [OrganizationModel](../Organization/README.md) |  |  | The institution this one is a branch of. Empty for a stand-alone university. |
| `description` | Amharic + English text |  |  | Optional short description. |
| `status` | `active` \| `inactive` |  | `active` | `active` tenants can use the system. `inactive` means the tenant is switched off; its data stays. |
| `isBranch` | `yes` \| `no` |  | `no` | `yes` when this Organization is a branch of `parentOrg`. |
| `createdBy` | id of [UserModel](../User/README.md) | yes |  | The user account that created the record. |

## Lifecycle

`active` → `inactive`, and back if the university returns. Nothing is deleted or cascaded: users, students and sessions of an inactive tenant still exist, so login and tenant checks must look at this status.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `parentOrg` | Lookup | Makes it fast to find records by `parentOrg`. |
| `status` | Lookup | Makes it fast to find records by `status`. |
| `isBranch` | Lookup | Makes it fast to find records by `isBranch`. |
| `name.en`, `name.am` | Lookup | Makes it fast to find records by `name.en`, `name.am`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `parentOrg` | [OrganizationModel](../Organization/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by** 95 models. Most use the standard `tenantId` field. Other links:

| Model | Field |
| --- | --- |
| [AuditLogModel](../Audit/README.md) | `targetTenantId` |
| [OrganizationModel](../Organization/README.md) | `parentOrg` |
| [PersonModel](../Person/README.md) | `tenantIds[]` |
| [StampModel](../Stamp/README.md) | `organizationId` |
| [TenantConnectionModel](../TenantConnection/README.md) | `requesterTenantId`, `targetTenantId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- `isBranch: "yes"` should always come with a `parentOrg`, and `"no"` without one.
- An Organization must not be its own parent, directly or through a chain.
- A parent gets **no** automatic access to its branches' data. Cross-tenant access must be authorized explicitly (see TenantConnection).

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
