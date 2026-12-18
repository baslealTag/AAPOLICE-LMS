# StudentCourseRegistrationModel: fields that might confuse you

An actual enrolled course attempt.

## 1. Points to Student, not enrollment

One course attempt can count for two programs (double degree), so it belongs to the Student. Each program is one item in `creditApplications`.

## 2. `creditApplications[].credits`

The credits for that program, taken from that program's curriculum. The same course can give 4 credits to one program and 6 to another.

## 3. `attemptNumber`

Counts how many times the student has taken this Course (1 = first time, 2 = repeat). Not the attempt at a quiz. See the "Course attempts" section of `README.md` for a full example.

## 4. `dropped` vs `withdrawn`

Dropped = removed during add/drop. Withdrawn = left after the deadline (usually a W grade).

## 5. `current`

A dropped or cancelled registration stays in the database with `current: no`, so history and slips still make sense.

## 6. `source` / `sourceRequestId` / `droppedByRequestId`

Why the registration exists and which request added or removed it.

## 7. `requirementId`

Has no `ref`. It is the `_id` of one item in `CurriculumVersion.requirements[]`, so it needs the matching `curriculumVersionId` next to it. Credits come from that requirement, not from the course.
