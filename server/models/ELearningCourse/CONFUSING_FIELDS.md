# ELearningCourseModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. A third "course"?

Course is the catalogue entry, CourseOffering is the class this term, and ELearningCourse is that class's website.

## 2. Where are the participants?

Not stored. They come from TeachingAssignment and StudentCourseRegistration, so a student who drops the course loses access at once.

## 3. Copying does not share

`copiedFromId` only remembers the origin. Materials and plans are new records, so changes here never touch last year's.
