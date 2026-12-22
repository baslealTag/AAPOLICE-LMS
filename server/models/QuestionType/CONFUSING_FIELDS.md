# QuestionTypeModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Adding a record does not add a feature

The names in `rendererAdapter` and `graderAdapter` must exist in the program. A new type without that code cannot be shown or marked.

## 2. Empty `tenantId` is on purpose

It means "for everyone". A query that only looks for the current tenant misses all built-in types.

## 3. The type called `description`

It shows instructions between questions. It takes no answer (`responseShape: "none"`) and has no marks. Do not mix it up with the field `description`.
