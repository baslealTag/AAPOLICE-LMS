# StudentEnrollmentGroupModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. It is not a class or a group of students

It always concerns **one** student. A class of students is StudentClassGroup.

## 2. A normal student needs no group

Someone studying one program has no StudentEnrollmentGroup. A change of department is not a group either; that is a StudentProgramPlacement.

## 3. The group does not list its enrollments

Find them with `StudentProgramEnrollment.find({ enrollmentGroupId })`.
