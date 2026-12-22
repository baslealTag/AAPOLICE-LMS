# ImportTargetModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. A target is a task, not a model

The `students` target may create a Person **and** a Student from one row. `staff` may create a Person and a UserPosition. So `fields[].key` values such as `person_email` are import vocabulary, not Mongoose paths.

## 2. `headerAliases` only suggest

They help match "E-mail Address" to `person_email`. The user still confirms the match in the template.

## 3. What does a `lookup` field do?

The spreadsheet says `MECH`, not a database id. The importer finds the Program whose code is MECH inside the same tenant. If nothing matches, the row is invalid.

## 4. `requiredOnCreate` and the template's `required`

The target sets the minimum. A template may be stricter, but cannot make a `requiredOnCreate` field optional for new records.

## 5. There is no link to the previous version

Versions of one target share `code` and differ by `version`.
