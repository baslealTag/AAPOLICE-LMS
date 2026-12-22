# PlatformSessionModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. PlatformSession or ActiveSession?

PlatformSession has no tenant: it is for work at platform level. ActiveSession belongs to one tenant and one membership, for the student and staff portals.

## 2. `sid`, `refreshTokenHash`, `tokenFamilyId`

| Field | Role | Secret? |
| --- | --- | --- |
| `sid` | names the session | no |
| `refreshTokenHash` | proves the browser holds the current token | yes; only the hash is stored and it is hidden |
| `tokenFamilyId` | ties together every token renewed from one sign-in | no |

If an already used refresh token shows up again, someone probably copied it. Revoke everything with that `tokenFamilyId`.

## 3. `securityVersion` is a copy

It never changes on the session. When the User's number goes up, this session no longer matches and must be refused.

## 4. Sessions disappear

`expiresAt` has an auto-delete index. That is expected, not data loss. A session without `expiresAt` is never deleted, so always set it.
