# CourseModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Where is the course name?

In CourseVersion. A student who took the course in 2020 should see the 2020 title, so each version keeps its own.

## 2. Course or CourseVersion?

| Use Course for | Use CourseVersion for |
| --- | --- |
| "MATH101 is a prerequisite" | "This class teaches version 3" |
| finding all attempts of a student | title, hours, outcomes, syllabus |

## 3. `currentVersionId` does not update old records

Moving it from v2 to v3 affects only new work. Offerings and curricula keep the version they stored.

## 4. Searching for "MATH201" finds nothing

The code is stored as `math201`. Mongoose lowercases values in ordinary queries on this field, but regular expressions and aggregation do not get that help. Convert the input yourself and display it in capitals.

## 5. Where are the credits?

Not here and not in CourseVersion. They are in `CurriculumVersion.requirements[].credits`, because programs may give the same course different credits.
