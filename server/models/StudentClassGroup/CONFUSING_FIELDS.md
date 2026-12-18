# StudentClassGroupModel: fields that might confuse you

A class/section of one program stage in one term (Year 4, Class A).

## 1. Class group vs Cohort

Cohort is the intake (everyone who started in 2024). A class group is the class they sit in this term. One cohort can be split into Class A and Class B, and a class can contain students from more than one cohort (repeaters).

## 2. `studyPeriodId`

Has no `ref`. It is the `_id` of one item in `CurriculumVersion.studyPeriods[]` (for example Year 4 Semester 1). Look it up with `curriculum.studyPeriods.id(studyPeriodId)`.

## 3. No list of students

Membership is stored on `StudentTermRegistration.classGroupId`, one record per student per term. To list Class A, query term registrations, not this model.

## 4. `previousClassGroupId`

The same students' group last term (Year 3 Class A), to follow a class through the years. It is not an older version of this record.

## 5. `academicTermId`

A class group exists for one term only. Next term, Year 4 Class A becomes a new record.

## 6. `organizationUnitId` vs `campusId`

The responsible department vs the campus where the class studies.

## 7. `capacity`

Size of the class, separate from each course offering's capacity.
