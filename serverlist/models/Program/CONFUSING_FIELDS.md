# ProgramModel: fields that might confuse you

An academic program a student can enroll in, for example "BSc Mechanical Engineering" or a pre-engineering entry program.

## 1. `academicLevels` (plural)

A program can belong to more than one level; it is an array even though most programs have one.

## 2. `programType` vs `academicLevels`

Type = Degree/Diploma/TVET. Level = Undergraduate/Graduate. They answer different questions.

## 3. `isAwardDestination`

`no` for entry or intermediate programs (like Pre-Engineering) that never award a degree; students must move on through a pathway.

## 4. Program vs curriculum

The program is the stable name. Courses and credits are in CurriculumVersion, which points back with `programId`.
