# ProgramTypeModel: fields that might confuse you

A program category such as Degree, Diploma, TVET, Certificate or Short Course. Shared by all tenants.

## 1. No `tenantId`

This catalog is shared by all organizations. Its unique indexes cover the whole database, so two tenants cannot have entries with the same code or name.

## 2. Unique names

Both `name.en` and `name.am` must be unique.
