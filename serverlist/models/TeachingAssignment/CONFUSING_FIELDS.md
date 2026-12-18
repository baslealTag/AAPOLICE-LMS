# TeachingAssignmentModel: fields that might confuse you

A course-eligible staff appointment teaching one offering.

## 1. `userPositionId` and `userId`

The appointment (job) proves the person may teach; `userId` is a copy for quick permission checks.

## 2. `role` vs `permissions`

`role` describes the job (primary instructor, grader...). `permissions` is what they can actually do. Defaults come from the role but are stored so they can be changed per person.

## 3. `permissions.grade` vs `permissions.submitGrades`

`grade` = mark students' work. `submitGrades` = submit the official grade report for the section (usually only the primary instructor).

## 4. Empty `components` and `classGroupIds`

Empty means all components and all of the offering's class groups, not none.

## 5. `substituteForId`

Set when this assignment covers another instructor for a short time; the original assignment is kept.

## 6. One active primary

A partial unique index allows only one active `primary_instructor` per offering.
