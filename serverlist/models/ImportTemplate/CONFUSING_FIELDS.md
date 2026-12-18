# ImportTemplateModel: fields that might confuse you

Maps the columns of one Excel layout to the fields of an import target.

## 1. `code` + `version` + `previousVersionId`

`code` names the family (all versions of the same template); `version` is 1, 2, 3... and every version is its own document. `previousVersionId` points to the version it replaced. Other records pin the exact version `_id`, so editing an active version would change history; create a new version instead.

## 2. `mappings[].column`

The Excel column header; `fieldKey` is the target field.

## 3. `blankCellPolicy`

`preserve` = an empty cell leaves the current value; `clear_optional` = it clears optional fields.
