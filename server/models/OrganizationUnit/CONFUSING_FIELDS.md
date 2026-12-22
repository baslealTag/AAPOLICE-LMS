# OrganizationUnitModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `typeId` and `parentId`

`typeId` answers "what is it?" and `parentId` answers "where is it?". Two departments share a type but may have different parents.

## 2. A campus is a unit too

There is no Campus model. Any `campusId` in other models points to an OrganizationUnit whose type is Campus. The database will accept a department id there, so check the type.

## 3. Finding everything below a unit takes several steps

Only the direct parent is stored. To get all units under a college, first find its children, then their children, and so on (or use `$graphLookup`).

## 4. The status comment is out of date

A comment in the model says `active, archived`. The values really accepted are `active` and `inactive`.

## 5. Unique names can get in the way

Two units in one tenant cannot have exactly the same name, even under different parents. "Registrar Office" on two campuses needs a distinguishing name such as "Registrar Office, Main Campus".
