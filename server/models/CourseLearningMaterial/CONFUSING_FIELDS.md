# CourseLearningMaterialModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. There is no "scheduled" status

A material that appears next week is already `published`, with `availableFrom` next week.

## 2. `familyId`, `previousVersionId`, `copiedFromId`

| Field | Links |
| --- | --- |
| `familyId` | all versions of this material to the first one |
| `previousVersionId` | version 3 to version 2 |
| `copiedFromId` | this year's copy to last year's material |

## 3. The first version needs its own id as `familyId`

Set it after creating the record. If it stays empty, the two unique indexes ignore the material and duplicates become possible.

## 4. `downloadable: "no"` is not protection

It tells the screen to hide the button. Someone who can view a file can usually save it.
