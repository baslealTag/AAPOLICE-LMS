# AttendanceRecordModel: fields that might confuse you

One student's attendance in one session.

## 1. `studentCourseRegistrationId`

Proves the student was enrolled in the course. `studentId` and `courseOfferingId` are copies for quick queries.

## 2. `late` vs `minutesLate`

`status: late` is the category; `minutesLate` is how late.

## 3. `excused` vs `excuse`

`status: excused` is the result; `excuse` holds the reason, evidence and who approved it.

## 4. `corrections`

Changes after attendance is locked are added here; the old value is never lost.

## 5. `method`

How it was recorded: by the instructor, by code/QR self check-in, or import.
