# UserModel: fields that might confuse you

A login account for a person: password, status and security counters.

## 1. `passwordHash`

Hidden (select: false); add `+passwordHash` only in login code.

## 2. `securityVersion`

Increase it to log the user out everywhere (sessions copy it).

## 3. `hasChangedPwd`

`no` forces a password change on first login.

## 4. `isSuperAdmin`

Platform-wide power, not tenant admin.

## 5. One user per person

Unique on `personId`.
