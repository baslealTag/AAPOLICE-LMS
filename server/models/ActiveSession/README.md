# ActiveSessionModel

A signed-in session inside one university, through one membership, for either the student or the staff portal.

## Who uses it and when

- **Tenant login** creates it after checking the User and TenantMembership.
- **Every request** to the student or staff portal is matched to it; the tenant comes from here.
- **Administrators** revoke sessions when access is removed.

## Example

```js
{ tenantId: aastu, userId: abebeUser, membershipId: abebeAtAastu, portal: "student",
  sid: "s_81f…", authenticationMethod: "password", expiresAt: "2026-12-29T08:00Z" }
```
If Abebe is also a lecturer and opens the staff portal, that is a second session with `portal: "staff"`.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university this session works in. Controllers take the tenant from here. |
| `userId` | id of [UserModel](../User/README.md) |  |  | The signed-in account. |
| `membershipId` | id of [TenantMembershipModel](../TenantMembership/README.md) |  |  | The membership that allowed entry. |
| `sid` | text |  |  | Public session id carried in the cookie or token. |
| `portal` | text |  | `student` | Which side they entered. Intended values: student, staff. The schema accepts any text. |
| `refreshTokenHash` | text (hidden from queries by default) |  |  | Hash of the current refresh token. |
| `tokenFamilyId` | text |  |  | Shared by all refresh tokens from one sign-in. |
| `securityVersion` | number |  | `0` | Copy of `User.securityVersion` at sign-in. |
| `authenticationMethod` | text |  | `password` | How they signed in. Intended values: password, sso. The schema accepts any text. |
| `mfaVerifiedAt` | date |  |  | When the second sign-in step was passed. |
| `deviceLabel` | text |  |  | Friendly device name. |
| `userAgentHash` | text |  |  | Hash of the browser's identification text. |
| `ipHash` | text |  |  | Hash of the network address. |
| `issuedAt` | date |  | now | When they signed in. |
| `lastSeenAt` | date |  | now | Last activity. |
| `expiresAt` | date |  |  | When the session ends and the record is deleted. |
| `revokedAt` | date |  |  | When it was ended early. |
| `revokedBy` | id of [UserModel](../User/README.md) |  |  | Who ended it. |
| `revocationReason` | text |  |  | Why it was ended. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Lifecycle

No status field. A session is valid when `revokedAt` is empty, `expiresAt` is ahead, `securityVersion` equals the User's, and the membership is still active.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `sid` | **Unique** | Each session id exists once. |
| `expiresAt` | Auto-delete (TTL) | MongoDB deletes the record soon after this time. |
| `tenantId`, `userId`, `revokedAt` | Lookup | A user's sessions in one university. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `userId` | [UserModel](../User/README.md) |
| `membershipId` | [TenantMembershipModel](../TenantMembership/README.md) |
| `revokedBy` | [UserModel](../User/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

No other model points to this one.

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- `membershipId` must belong to the same `userId` and `tenantId`.
- When a membership or StaffAccess ends, revoke its sessions in the same operation.
- A student session must not reach staff functions, even if the same person is also staff.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
