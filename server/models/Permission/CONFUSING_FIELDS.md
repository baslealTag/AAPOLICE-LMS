# PermissionModel: fields that might confuse you

One action that can be allowed, such as `view_users` or `approve_registration`.

## 1. `code_name`

The stable key used in code (snake_case field name, unlike the camelCase used elsewhere).

## 2. `isSensitivePermission`

Marks permissions that need extra care (for example extra approval or audit).

## 3. No `tenantId`

This catalog is shared by all organizations. Its unique indexes cover the whole database, so two tenants cannot have entries with the same code or name.
