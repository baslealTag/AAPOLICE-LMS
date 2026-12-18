# QuestionTypeModel: fields that might confuse you

Catalog of supported question formats.

## 1. No `tenantId`

Built-in types are shared by all tenants. A tenant-specific type has a `tenantId`.

## 2. `code`

Chooses the program code (adapter) that displays and grades the question. Adding a type in the database does not add new grading logic.

## 3. `responseShape`

What kind of answer a student gives (option ids, true/false, blanks, text, files).

## 4. `description` type

Instructions only, no answer and no marks.
