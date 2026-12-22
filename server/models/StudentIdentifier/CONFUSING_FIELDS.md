# StudentIdentifierModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Student number, enrollment number, database id

| Value | Example | Identifies |
| --- | --- | --- |
| `studentNumber` | ETS0123/16 | the student, as printed on the ID card |
| `StudentProgramEnrollment.enrollmentNumber` | ENR-2023-0456 | one admission to one program |
| `Student._id` | 665f… | the record in the database |

## 2. One student can have several numbers

For example a legacy number and a new one, or one per degree. Searching must look through all of them, including inactive ones.

## 3. Status here is about the number

`inactive` does not mean the student left. That is the enrollment's status.
