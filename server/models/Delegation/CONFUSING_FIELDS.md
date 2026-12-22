# DelegationModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `delegator` and `fromPosition`

`fromPosition` is the **job** ("Head of Mechanical"); `delegator` is the **person** in it (Dr. Hana). If Dr. Hana leaves the job, the authority behind the delegation is gone, even if the status still says `active`.

## 2. `active` does not mean "in force today"

An active delegation can be in the future or already over. Always compare the dates.

## 3. An empty `permissionIds` gives nothing

It does not mean "everything the position can do". List each permission.

## 4. How it relates to `UserPosition.delegated_personnel`

That field only names who is covering a job. This model gives the actual permissions. One without the other is possible, so do not treat them as copies.
