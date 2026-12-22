# TeachingAssignmentModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `role` gives no rights

A `primary_instructor` whose permissions are all `no` can do nothing. Always check `permissions`, never the role.

## 2. `grade` and `submitGrades`

`grade` is marking a student's exam. `submitGrades` is sending the whole class's final grades to the department. Usually only the primary instructor does the second.

## 3. Empty lists mean "everything"

Empty `components` = lectures, labs and all the rest. Empty `classGroupIds` = every class.

## 4. Position and user

The position shows in which job they teach. `userId` is a copy that saves a lookup on each request. If they disagree, trust the position and correct the copy.

## 5. Substitutes

A substitute gets an own assignment with a short date range and `substituteForId`. The original stays `active`, so the substitute cannot also have the role `primary_instructor`.
