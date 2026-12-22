# AcademicLevelModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. It is not the year of study

"Undergraduate" is a level. "Second year" is a place in a curriculum (`studyPeriods[].studyYear`).

## 2. `levelNumber` only gives the order

It has no other meaning. Because it is unique, inserting a level between 2 and 3 means renumbering the later ones first.

## 3. Shared by all universities

There is no `tenantId`. Renaming a level renames it for everyone, so only a super admin should.

## 4. Capitals here, lowercase elsewhere

`levelCode` is stored as `UG`; most other codes in the project are stored in lowercase.
