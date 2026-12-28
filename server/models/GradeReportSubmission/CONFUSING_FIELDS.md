# GradeReportSubmissionModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `entries` is a copy

The real grade is in CourseResult. The copy proves exactly what the approver saw.

## 2. `approved` is not finished

Grades are official only when the sheet is `applied`. Between the two, the system still has to update every CourseResult.

## 3. Supplementary sheet or grade change?

- The student had **no** approved grade: `supplementary` sheet.
- The student already has one, even an I: GradeChangeRequest.

## 4. `attemptNumber` is counted for each type

The first supplementary sheet is number 1, even after regular attempt 2. Say the type with the number: "supplementary 1".

## 5. Official and visible are different

Grades can be official today and shown to students on one common day. `publishedAt` holds that day.
