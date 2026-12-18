# Why CourseOffering has one row per section

A **CourseOffering** is one class of a course actually running in one real term:

- **One CourseVersion**: it pins the exact content version taught (for example
  EENG4101 v2), not only the course code. If the syllabus changes later, old
  offerings still show what was actually taught.
- **In one term**: it belongs to one AcademicTerm, such as 2027 Semester 1.
  The same course taught next semester is a new offering.
- **As one section**: if a course runs as two separate classes at the same
  time, each class is its own offering, with its own `sectionLabel`,
  capacity, instructors and timetable.

```js
// EENG4101 v2 taught to two groups in 2027 Semester 1
{ code: "eeng4101-a", academicTermId: sem1_2027, courseVersionId: eeng4101_v2,
  sectionLabel: "A", classGroupIds: [classA], capacity: 60 }
{ code: "eeng4101-b", academicTermId: sem1_2027, courseVersionId: eeng4101_v2,
  sectionLabel: "B", classGroupIds: [classB], capacity: 40 }
```

## Course vs CourseVersion vs CourseOffering

| Model          | Answers                                   | Example                                  |
| -------------- | ----------------------------------------- | ---------------------------------------- |
| Course         | Which course is this, permanently?        | EENG4101                                 |
| CourseVersion  | What does it contain?                     | v2: syllabus, hours, outcomes            |
| CourseOffering | When, where and for whom does it run?     | v2, 2027 Sem 1, Section A, 60 seats      |

## Why a separate row for each section

Each section has its own students, instructor, room and seat limit, and many
other records must point at one exact section. A separate row gives them one
id to point at.

If Section A and Section B were one row, these would break:

| Need                    | What goes wrong with one shared row                                                                 |
| ----------------------- | --------------------------------------------------------------------------------------------------- |
| Capacity                | A has 60 seats and B has 40, but one row has one `capacity` and one `enrolledCount`.                |
| Who teaches whom        | Dr. Abebe teaches A and Dr. Selam teaches B. A TeachingAssignment on the shared row can't say which, so both could see and grade both classes. |
| Timetable and attendance| A meets Monday 08:30 in B-204, B meets Tuesday 14:00 in C-101. A ClassSession must belong to one section or the attendance list mixes both classes. |
| Student registration    | StudentCourseRegistration stores `courseOfferingId`; with one row you can't tell which section Hana is in. |
| E-learning and quizzes  | Each section can have its own workspace, materials and quiz dates; ELearningCourse is one per offering. |
| Grade submission        | Each instructor submits grades for their own section, often at different times.                    |

## Why not an embedded `sections[]` array

The other option is one offering with `sections: [{ label: "A" }, { label: "B" }]`.
Then every model above would need both `courseOfferingId` and a `sectionId`,
and the section could not use a normal `ref`, a unique index or `populate`,
because it is an embedded subdocument. A separate row keeps every link to a
single id.

## Shared data is not duplicated

The course content stays in `courseVersionId` and the term in
`academicTermId`. To list all sections of a course in a term:

```js
CourseOfferingModel.find({ tenantId, academicTermId, courseVersionId });
```

The unique index on tenant/term/courseVersion/campus/studyMode/sectionLabel
stops two rows for the same section.
