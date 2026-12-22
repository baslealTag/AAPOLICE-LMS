# PermissionModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `code_name` is the one that matters

Code checks `code_name`. `name` is only a label and can be translated or reworded freely. Note the underscore style; other models use `code`.

## 2. `isSensitivePermission` does nothing by itself

It is a label. Extra checks happen only where middleware is written to look at it.

## 3. No tenant

The list is global, so one university cannot have a private permission. What differs per university is who holds it, through Group and StaffAccess.
