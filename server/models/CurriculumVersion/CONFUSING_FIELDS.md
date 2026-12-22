# CurriculumVersionModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `seriesCode`, `code` and `version`

| Field | Example | Names |
| --- | --- | --- |
| `seriesCode` | `mech_regular` | the family |
| `version` | 2 | the edition in that family |
| `code` | `mech_regular_2028` | this one record |

## 2. Credits live here, not on the course

Dynamics can be worth 4 credits in Mechanical and 3 in Civil. Always read `requirements[].credits` from **the student's** curriculum.

## 3. Prerequisites: all of them are needed

Two entries mean A **and** B. There is no way to write "A or B". `acceptedCourseVersionIds` limits which versions count; it does not make the course optional.

## 4. Prerequisite or corequisite?

A prerequisite must be passed before. A corequisite is taken at the same time. It works one way: if Physics Lab lists Physics, a student may take Physics without the lab, but not the lab without Physics.

## 5. `requirements` do not say when a course is taken

`studyPeriods` and `requirements` are not linked to each other. Do not guess the semester from the order of the list. The term is known when a CourseOffering is made.

## 6. `supporting_common` does not mean optional

Both categories are compulsory. The label only separates major courses, for example to work out a major CGPA.

## 7. Ids without a `ref`

Other models store `studyPeriodId` and `requirementId`. Those are `_id`s of items inside this document: load the curriculum, then `curriculum.requirements.id(requirementId)`.
