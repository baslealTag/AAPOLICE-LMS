# StaffAccessModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. How the three lists combine

```text
(permissions of every group + addPrms) − restrictedPrms = what the person can do
```
Order does not matter. If "delete student" is in both `addPrms` and `restrictedPrms`, it is **not** allowed.

## 2. Empty unit means more access, not less

`organizationUnitId: null` covers the whole university. A forgotten unit therefore gives far too much power, so the screen should make "whole university" an explicit choice.

## 3. `includeDescendants` is true/false

Most flags in this project are the texts `yes` and `no`. This one is a real Boolean, so `includeDescendants === "yes"` is never true.

## 4. One person, several records

Someone who works for two colleges has two StaffAccess records. Evaluate each with its own unit: a permission granted for College A must not be used in College B.
