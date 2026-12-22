# QuestionBankModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `ownerUnitId` and `courseIds`

Who owns it, and what it is for. A bank owned by Mathematics can serve an engineering course.

## 2. `access` and `shareWithUnit`

`shareWithUnit: "yes"` gives the whole department **viewing** only. To let someone edit, add them to `access`.

## 3. Access goes to a position

If a lecturer's appointment ends, their access should end too, though the entry stays in the list. Check that the position is still active.
