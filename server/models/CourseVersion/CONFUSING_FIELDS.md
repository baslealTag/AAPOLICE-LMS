# CourseVersionModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Contact hours are not credits

48 lecture hours is teaching time. Credits are given by each curriculum.

## 2. Learning outcomes have hidden ids

Each outcome gets an `_id` automatically. A teaching plan stores that id, without a `ref`. Read the text with `courseVersion.learningOutcomes.id(outcomeId)`. A new version has **new** outcome ids.

## 3. When is a new version needed?

| Change | New CourseVersion? |
| --- | --- |
| Title, outcomes, hours or syllabus | Yes |
| One program wants 4 credits instead of 3 | No, change that curriculum |
| Another department takes over the course | No, change Course |

## 4. `academicLevelIds` is not the year of study

It says undergraduate or postgraduate. Second year or third year comes from the curriculum.
