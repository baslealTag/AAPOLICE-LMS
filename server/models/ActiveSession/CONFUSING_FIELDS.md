# ActiveSessionModel: fields that might confuse you

A login session inside one tenant, through one membership, for the student or staff portal.

## 1. `membershipId`

The session is for one tenant through one membership; a user in two tenants has separate sessions.

## 2. `portal`

Which portal they logged into (student or staff).

## 3. `sid` / `refreshTokenHash` / `tokenFamilyId` / `securityVersion`

Same meaning as in PlatformSession.

## 4. `expiresAt` TTL index

Expired sessions are deleted automatically.
