# PlatformSessionModel

A signed-in session at platform level, for super admins and other users working outside any single university. One record per device sign-in.

## Who uses it and when

- **Platform login** creates it; each refresh updates it.
- **The user's "my devices" screen** lists sessions and revokes one.
- **Security staff** revoke sessions after an incident.

## Example

A platform admin signs in from Chrome on Windows. One PlatformSession is created with `deviceLabel: "Office PC"`, `browserName: "Chrome"`, and `expiresAt` seven days ahead. MongoDB removes it after that.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `userId` | id of [UserModel](../User/README.md) |  |  | Whose session it is. |
| `sid` | text |  |  | Public session id carried in the cookie or token. |
| `deviceLabel` | text |  |  | Friendly name shown in the device list. |
| `deviceType` | text |  |  | Phone, desktop or tablet. |
| `browserName` | text |  |  | Browser name. |
| `operatingSystem` | text |  |  | Operating system. |
| `userAgentHash` | text |  |  | Hash of the browser's identification text, to notice a change without storing it. |
| `ipHash` | text |  |  | Hash of the network address, for the same reason. |
| `tokenFamilyId` | text |  |  | Shared by all refresh tokens that came from one sign-in. |
| `securityVersion` | number |  | `0` | Copy of `User.securityVersion` at sign-in. |
| `refreshTokenHash` | text (hidden from queries by default) |  |  | Hash of the current refresh token. |
| `issuedAt` | date |  | now | When the person signed in. |
| `lastSeenAt` | date |  | now | Last activity. |
| `expiresAt` | date |  |  | When the session ends and the record is deleted. |
| `revokedAt` | date |  |  | When it was ended early. Empty means not revoked. |
| `revokedBy` | id of [UserModel](../User/README.md) |  |  | Who ended it: the user or an administrator. |
| `revocationReason` | text |  |  | Why it was ended. |
| `mfaVerifiedAt` | date |  |  | When the second sign-in step was passed. Empty means it was not. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Lifecycle

There is no status field. Work it out:

| State | Condition |
| --- | --- |
| Valid | `revokedAt` empty, `expiresAt` ahead, `securityVersion` equals the User's |
| Revoked | `revokedAt` is set |
| Outdated | `securityVersion` is lower than the User's |
| Expired | `expiresAt` has passed; the record disappears soon after |

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `sid` | **Unique** | Each session id exists once. |
| `expiresAt` | Auto-delete (TTL) | MongoDB deletes the record soon after this time. |
| `userId`, `revokedAt`, `expiresAt`, `lastSeenAt` | Lookup | A user's open sessions, most recently used first. |
| `userId`, `tokenFamilyId` | Lookup | Finds all sessions of a token family, to revoke them together. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `userId` | [UserModel](../User/README.md) |
| `revokedBy` | [UserModel](../User/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

No other model points to this one.

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Check all four conditions on every refresh.
- MongoDB's clean-up runs about once a minute, so an expired record can still be found. Compare the date yourself.
- Keep lasting evidence in AuditLog, because sessions are deleted.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
