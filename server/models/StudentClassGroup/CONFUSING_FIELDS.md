# StudentClassGroupModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Where is the list of students?

On StudentTermRegistration. Class members are `StudentTermRegistration.find({ classGroupId, current: "yes" })`. That keeps history for every term.

## 2. Class or cohort?

| | Cohort | Class group |
| --- | --- | --- |
| Means | everyone admitted together | everyone taught together |
| Lasts | the whole program | one term |
| Example | 2025 intake | Year 2, Class A |

A student repeating a year sits in a class with a later cohort.

## 3. `studyPeriodId` has no `ref`

Load the curriculum, then `curriculum.studyPeriods.id(studyPeriodId)`.

## 4. `previousClassGroupId` is not an old version

It is a different class record from the term before, used to follow the group over the years.

## 5. `capacity` here and on the offering

This is the size of the class. `CourseOffering.capacity` is the number of seats in one course, which may serve several classes.
