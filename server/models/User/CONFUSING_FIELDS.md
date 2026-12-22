# UserModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `securityVersion`: signing someone out everywhere

Each session stores the number it was created with. On password change or suspected theft, add 1 to the User. Any session with a lower number must be refused.
```text
User.securityVersion 3 → 4
Session A (3) refused    Session B (3) refused    New login (4) accepted
```
The comparison happens in authentication code; the schema only stores the number.

## 2. `hasChangedPwd: "no"` does not force anything

It is a fact ("still on the first password"), not an instruction. If first login must force a change, the login route has to apply that rule.

## 3. `lockoutUntil` and `status: "inactive"`

Lockout is short and automatic, after wrong passwords. Inactive is a decision by an administrator and lasts until reversed.

## 4. `isSuperAdmin` is not "university admin"

It means the whole platform, every tenant. A university's own administrator is an ordinary User with a StaffAccess.

## 5. `passwordHash` seems to be missing

It is hidden from queries. Only login code should ask for it with `.select("+passwordHash")`.
