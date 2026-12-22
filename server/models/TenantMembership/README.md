# TenantMembershipModel

Says that a login account belongs to a university. If the account holder is a student there, it also says which Student record is theirs. It is the gate to a tenant's portals.

## Who uses it and when

- **Registration and admin services** create it when an account is given access to a tenant.
- **Login** looks for an active membership before opening an ActiveSession.
- **StaffAccess** attaches staff permissions to it.

## Example

Hana studies at AASTU and works at AAU. She has one User and two memberships:

| tenantId | userId | studentId |
| --- | --- | --- |
| AASTU | Hana's User | Hana's Student record at AASTU |
| AAU | Hana's User | empty |

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university the account belongs to. |
| `userId` | id of [UserModel](../User/README.md) |  |  | The login account. |
| `studentId` | id of [StudentModel](../Student/README.md) |  |  | The person's Student record in this tenant. Empty for people who are not students there. |
| `status` | `active` \| `inactive` |  | `active` | `inactive` closes this tenant to the account; other tenants are unaffected. |
| `validFrom` | date |  | now | When access starts. |
| `validUntil` | date |  |  | When access ends. Empty means no planned end. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Lifecycle

`active` ↔ `inactive`. Setting it inactive does not close open sessions or revoke StaffAccess; do those in the same operation.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `userId` | **Unique** | Within one tenant, no two records may have the same `userId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `userId` | [UserModel](../User/README.md) |
| `studentId` | [StudentModel](../Student/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [ActiveSessionModel](../ActiveSession/README.md) | `membershipId` |
| [NotificationModel](../Notification/README.md) | `recipientMembershipId` |
| [StaffAccessModel](../StaffAccess/README.md) | `membershipId` |
| [WorkflowTaskModel](../WorkflowTask/README.md) | `assignedMembershipId` |
| [InitialStudentRegistrationModel](../InitialStudentRegistration/README.md) | `result.tenantMembershipId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- `studentId` must be a Student of the same tenant **and** the same Person as the User.
- The Person's `tenantIds` must include this tenant.
- Access is valid only when status is `active` and today is inside the dates.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
