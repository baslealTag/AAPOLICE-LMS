# AcademicLevelModel: fields that might confuse you

The type/level of study: TVET, Undergraduate, Graduate, Postgraduate. Not the year of study.

## 1. Not the year of study

Year 1/Year 4 comes from the curriculum's `studyPeriods`. AcademicLevel is TVET/Undergraduate/Graduate/Postgraduate.

## 2. `levelCode`

Short fixed code (UG, PG) for code checks and imports, stored in uppercase.

## 3. `levelNumber`

Order of the levels (1, 2, 3...). Unique, so adding a level between two others means renumbering.

## 4. No `tenantId`

This catalog is shared by all organizations. Its unique indexes cover the whole database, so two tenants cannot have entries with the same code or name.
