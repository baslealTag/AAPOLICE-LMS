# ImportTargetModel: fields that might confuse you

Describes what can be imported (for example courses or students) and which fields exist.

## 1. `code` + `version` + `previousVersionId`

`code` names the family (all versions of the same import target); `version` is 1, 2, 3... and every version is its own document. `previousVersionId` points to the version it replaced. Other records pin the exact version `_id`, so editing an active version would change history; create a new version instead.

## 2. `fields[].key`

The internal field name templates map to.

## 3. `headerAliases`

Other column titles that are recognized automatically.

## 4. `lookupKey`

For `lookup` fields: how to find the referenced record (for example by course code).

## 5. `requiredOnCreate`

Required only when creating, not when updating.
