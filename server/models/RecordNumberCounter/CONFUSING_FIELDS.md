# RecordNumberCounterModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Why is it not in RecordNumberFormat?

The format is changed by a person, once in a while. The counter is changed by the system, every time a record is created. If they were one record, saving the settings page could write an old count back, and two cases would get the same number.

## 2. `lastNumber` is already used

If it is 31, the next number is 32. Do not give 31 again.

## 3. `period` is not the academic year

It is one year, such as `2026`, never `2026/27`. For an Ethiopian year it is the Ethiopian one, such as `2019`.

## 4. It does not know the prefix

When the prefix changes, the count goes on. See section 3 in [RecordNumberFormat](../RecordNumberFormat/CONFUSING_FIELDS.md).
