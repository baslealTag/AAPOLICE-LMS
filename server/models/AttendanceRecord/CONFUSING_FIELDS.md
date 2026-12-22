# AttendanceRecordModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `excused` and `excuse`

`status: "excused"` is the result. `excuse` holds the reason and proof. An excuse waiting for approval can exist while the status is still `absent`.

## 2. Which status is the right one?

Always the top-level `status`. `corrections` is only history.

## 3. No record is not the same as absent

It means nobody recorded anything, perhaps because attendance was never taken. Count absences from records, not from missing ones.

## 4. Why both registration and student?

The registration proves the student belonged to the class. `studentId` and `courseOfferingId` are copies that make reports fast.
