# CourseOfferingModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Course, CourseVersion, CourseOffering

| Model | Example |
| --- | --- |
| Course | MATH201 |
| CourseVersion | MATH201 as taught since 2024 |
| CourseOffering | MATH201 this semester, Section A |

## 2. `classGroupIds` is not the list of students

It says which classes the course is planned for; a normal registration enrolls students from it. The students really in the course are the StudentCourseRegistrations.

## 3. `offeringUnitId` is often not the student's department

Mathematics teaches MATH201 to engineering students. The owner here is Mathematics.

## 4. `capacity` empty or 0

Empty means no limit. 0 means no seats at all.

## 5. Never edit `enrolledCount`

Two students may ask for the last seat at the same moment. The service raises the counter in a single step that fails when the course is full. A manual change breaks that protection.

## 6. `curriculumRequirements` has no credits

It only says "this counts as that requirement". The credits come from each student's own curriculum, so classmates may earn different credits.
