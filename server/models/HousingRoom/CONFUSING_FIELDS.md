# HousingRoomModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `available` does not mean free

It means the bed can be used. Whether someone sleeps in it is in HousingAllocation (`current: "yes"`).

## 2. There is no capacity field

Count the beds with `status: "available"`.

## 3. Deleting and adding a bed again breaks history

The new bed has a new `_id`, and old allocations point to a bed that no longer exists.

## 4. Not a LearningSpace

LearningSpace is for classes and exams.
