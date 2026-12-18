# FormDefinitionModel: fields that might confuse you

One version of a configurable form: its fields, options and limits.

## 1. `code` + `version` + `previousVersionId`

`code` names the family (all versions of the same form); `version` is 1, 2, 3... and every version is its own document. `previousVersionId` points to the version it replaced. Other records pin the exact version `_id`, so editing an active version would change history; create a new version instead.

## 2. `fields[].key`

Answers refer to the field by this key, not by label or position. Do not change keys in a new version unless the meaning changes.

## 3. `fields[].required` is a Boolean

Unlike the yes/no strings used elsewhere.

## 4. `constraints`

Stored here but enforced by controllers, not by Mongoose.

## 5. `type: description`

Display-only text; it has no answer.
