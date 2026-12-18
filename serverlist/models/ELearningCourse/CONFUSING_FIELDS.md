# ELearningCourseModel: fields that might confuse you

The online workspace of one CourseOffering.

## 1. Not a second course

It does not replace Course or CourseOffering. There is exactly one workspace per offering.

## 2. No participant lists

Who can use it is worked out from TeachingAssignments (instructors) and StudentCourseRegistrations (students), so dropping a course removes access.

## 3. `copiedFromId`

The workspace from a previous term its content was copied from. Documents are copied, not shared.

## 4. `courseId` / `courseVersionId` / `academicTermId`

Copies from the offering for easy searching.

## 5. `title`

Starts as the course name but can be changed for the workspace.
