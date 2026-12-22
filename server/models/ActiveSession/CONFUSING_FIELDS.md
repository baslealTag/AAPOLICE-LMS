# ActiveSessionModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Two universities means two sessions

The tenant is fixed at sign-in. Switching university creates another ActiveSession; it does not edit `tenantId`.

## 2. `portal` separates roles of one person

A PhD student who teaches signs in to one portal at a time. Check `portal` before using staff permissions.

## 3. `portal` and `authenticationMethod` accept anything

The allowed values are only a comment in the code, not an `enum`. A typo such as "Student" is saved without error and then never matches.

## 4. The token fields work as in PlatformSession

See [PlatformSession](../PlatformSession/CONFUSING_FIELDS.md) for `sid`, `refreshTokenHash`, `tokenFamilyId` and `securityVersion`.
