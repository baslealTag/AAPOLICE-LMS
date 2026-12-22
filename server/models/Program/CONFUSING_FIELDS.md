# ProgramModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. A common first year is a Program too

"Engineering" (common stage) and "Electrical Engineering" are two programs. The first has `isAwardDestination: "no"`. A student moves between them through StudentProgramPlacement **without** a second admission.

## 2. `academicLevels` and `programType` have no "Id" in their names

They do hold ids, unlike `academicLevelIds` in other models. Use them directly with `populate`.

## 3. A comment in the code is misleading

Beside `programType` it says "Fast-track, Regular, Part-time". Regular and part-time are study modes, and fast-track is an enrollment group type. Program types are Degree, Diploma, Certificate and so on.

## 4. Program or curriculum?

The program is "Mechanical Engineering". The curriculum is "the 2026 list of courses for Mechanical Engineering". One program has many curricula over the years.
