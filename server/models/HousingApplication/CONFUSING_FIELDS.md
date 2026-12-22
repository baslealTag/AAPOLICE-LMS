# HousingApplicationModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `approved` is not a bed

The bed is given in a HousingAllocation. Only then does the status become `allocated`.

## 2. `academicTermId: null` has a meaning

It is not missing data. It means the whole year.

## 3. Room-mates must both ask

If Sara names Hana but Hana does not name Sara, the wish does not count. The ids are Students, not Users.

## 4. Wishes and needs

`preferences` can be ignored. `specialNeeds.requiredFeatures` should be met.

## 5. `specialNeeds` seems to be missing

It is hidden. Ask with `.select("+specialNeeds")`, for authorized staff only.
