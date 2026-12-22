# PermissionCategoryModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. A category grants nothing

You cannot give someone "all of Registration" by pointing at the category. Permissions are given one by one or through a Group.

## 2. Category or Group?

Category = how the list is **displayed**. Group = a bundle that is **given to people**. "Registration" is a category; "Registrar officer" is a group and usually mixes permissions from several categories.

## 3. Shared by all universities

There is no `tenantId`, so renaming a category changes it for everyone.
