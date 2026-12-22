# OrganizationUnitTypeModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Which direction does `allowedParentTypeIds` point?

Upwards. On "Department" you list what may be **above** it (College), not what may be below it.

## 2. What does an empty list mean?

A type with no allowed parents is normally a top-level type such as Campus. The schema cannot tell "top level" from "someone forgot to fill it in", so the setup screen should ask.

## 3. Type or unit?

The type is the word "Department". The unit is "Mechanical Engineering Department". Rename the type and every department is still a department; rename the unit and only that one changes.

## 4. Uniqueness covers both languages together

The unique index is on the whole `name` object. `{en: "College", am: "ኮሌጅ"}` and `{en: "College", am: "ኮሌጅ "}` count as different, so check each language separately in the controller.
