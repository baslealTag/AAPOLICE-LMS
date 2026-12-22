# TenantConnectionModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. A connection works in one direction

The requester gets access to the target's data. The target gets nothing in return. If both universities want access, create two connections, one each way.

## 2. There is no `tenantId`

The record belongs to both sides. A tenant's own list must search both fields:
```js
{ $or: [{ requesterTenantId: me }, { targetTenantId: me }] }
```

## 3. What the unique index allows

The same two tenants may have several connections as long as `code` differs. Reusing a code after a connection was revoked fails; reactivate the old one or pick a new code.

## 4. Not in `models/index.js`

See "Known gaps" in the README. `populate` against this model fails unless the file was required somewhere.
