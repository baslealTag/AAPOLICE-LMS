# PermissionCategoryModel: fields that might confuse you

A grouping of permissions for display (Users, Registration, Grades...).

## 1. No `tenantId`

This catalog is shared by all organizations. Its unique indexes cover the whole database, so two tenants cannot have entries with the same code or name.

## 2. Only for grouping

Categories do not grant anything.
