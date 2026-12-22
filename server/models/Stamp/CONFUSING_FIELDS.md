# StampModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. There is no `tenantId`

The university is in `organizationId`. A generic "add tenantId to every query" helper finds nothing here.

## 2. `orgType` and `organizationUnitId` must agree

The database accepts `orgType: "organization"` with a unit filled in. The controller must refuse it.

## 3. The new stamp's name must be different

Inactive stamps keep their names. Call the next one "Registrar stamp 2027".

## 4. Changing a stamp does not change issued papers

IssuedDocument keeps its own copy of the image in `stamps[]`.
