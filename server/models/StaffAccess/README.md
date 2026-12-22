# StaffAccessModel

Gives a member of a university their staff permissions: a set of permission groups, plus individual extras, minus individual restrictions. It can cover the whole tenant or only one unit.

## Who uses it and when

- **Tenant admin** grants and revokes access.
- **Authorization middleware** reads the person's StaffAccess records to decide whether an action is allowed.

## Example

```js
// Sara works as a registrar officer for the College of Engineering and its departments
{ membershipId: saraAtAastu, organizationUnitId: collegeOfEngineering, includeDescendants: true,
  group: [registrarOfficer], addPrms: [issueTranscript], restrictedPrms: [deleteStudent],
  status: "active", grantedBy: tenantAdmin, reason: "Appointed registrar officer" }
```
Sara's permissions = everything in "Registrar officer" + issue transcript − delete student.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university the access applies to. |
| `membershipId` | id of [TenantMembershipModel](../TenantMembership/README.md) |  |  | The member receiving the access. |
| `organizationUnitId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Limits the access to one unit. Empty means the whole university. |
| `includeDescendants` | true/false |  | `false` | When true, units below `organizationUnitId` are covered too. |
| `group[]` | list of: id of [GroupModel](../Group/README.md) |  |  | Permission groups granted. |
| `addPrms[]` | list of: id of [PermissionModel](../Permission/README.md) |  |  | Extra permissions on top of the groups. |
| `restrictedPrms[]` | list of: id of [PermissionModel](../Permission/README.md) |  |  | Permissions taken away, even if a group or `addPrms` gives them. |
| `reason` | text |  |  | Why access was given or changed. |
| `status` | `active` \| `revoked` |  | `active` | `revoked` ends the grant. |
| `validFrom` | date |  | now | When the grant starts. |
| `validUntil` | date |  |  | When it ends. Empty means no planned end. |
| `grantedBy` | id of [UserModel](../User/README.md) |  |  | Who gave it. |

## Lifecycle

`active` → `revoked`. Because of the unique index, giving access again for the same unit means reactivating the same record. Write an AuditLog so the history is not lost.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `membershipId`, `organizationUnitId` | **Unique** | One record per member and unit (and one tenant-wide record). To change access, edit that record; do not add another. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `membershipId` | [TenantMembershipModel](../TenantMembership/README.md) |
| `organizationUnitId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `group[]` | [GroupModel](../Group/README.md) |
| `addPrms[]` | [PermissionModel](../Permission/README.md) |
| `restrictedPrms[]` | [PermissionModel](../Permission/README.md) |
| `grantedBy` | [UserModel](../User/README.md) |

No other model points to this one.

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- The membership, unit and groups must belong to the same tenant.
- `restrictedPrms` always wins.
- Check status and dates on every request; nothing expires automatically.
- A super admin account should have no StaffAccess.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
