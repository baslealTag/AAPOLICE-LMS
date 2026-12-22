# ProgramTypeModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. No `tenantId`

Universities cannot have their own types. If one needs a different name, the change affects all.

## 2. No code to rely on

There is only a name, so code should store the id and not compare names, which can be reworded.

## 3. Type, level and mode

For an evening BSc: type = Degree, level = Undergraduate, mode = Evening. Three separate models.
