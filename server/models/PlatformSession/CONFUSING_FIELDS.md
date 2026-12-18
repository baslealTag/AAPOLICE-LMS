# PlatformSessionModel: fields that might confuse you

A login session at platform level (super admin / platform users), not tied to one tenant.

## 1. PlatformSession vs ActiveSession

Platform sessions are for platform-level users and have no tenant. Tenant users get ActiveSession.

## 2. `sid`

Public session id stored in the cookie/token. The secret part is `refreshTokenHash` (hidden with select: false).

## 3. `tokenFamilyId`

All refresh tokens issued one after another share it. If an old token is reused, revoke the whole family.

## 4. `securityVersion`

Copied from the user; if the user's number increases (password change), older sessions become invalid.

## 5. `expiresAt` TTL index

MongoDB deletes the document automatically when `expiresAt` passes.

## 6. `userAgentHash` / `ipHash`

Hashes, not the real values, for privacy.
