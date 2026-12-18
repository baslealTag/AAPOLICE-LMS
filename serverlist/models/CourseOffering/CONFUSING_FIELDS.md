# CourseOfferingModel: fields that might confuse you

One CourseVersion taught in one term as one section. See also WHY_ONE_ROW_PER_SECTION.md.

## 1. `courseId` and `courseVersionId`

Both are stored. `courseId` is the permanent course, `courseVersionId` the exact content taught. `courseId` is a copy for easy searching.

## 2. `offeringUnitId`

The department that teaches it. It can differ from the student's department (for example Mathematics teaching Engineering students).

## 3. `classGroupIds`

The classes the offering is planned for. This is what builds a class's normal-term course load. It is not the list of enrolled students; those are StudentCourseRegistrations.

## 4. `curriculumRequirements[]`

Which curriculum requirements this offering can satisfy. It does not store credits; credits come from each student's own curriculum.

## 5. `capacity` vs `enrolledCount`

`capacity` is the seat limit (`null` = unlimited). `enrolledCount` is a counter the system changes in the same transaction as course registrations, so two students cannot take the last seat. Never edit it by hand.

## 6. `sectionLabel`

A, B, C... Together with term, course version, campus and mode it must be unique.

## 7. `sourceSystem` / `externalId` / `importBatchId`

Only for records that came from a bulk import or an old system. Normal records leave them empty.
