# AssessmentGradingRecordModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Never edit a mark

Add a revision with a `reason`. Otherwise nobody can explain later why a grade changed.

## 2. Where is the list of answers to mark?

There is none. An answer whose attempt item has `gradingMode: "manual"` and no current record is waiting. Find them with a query.

## 3. Grading record, result, course result

| Model | Marks for |
| --- | --- |
| AssessmentGradingRecord | one answer |
| AssessmentResult | one attempt |
| CourseResult | the whole course |

## 4. `gradedBy` and `enteredBy`

For a paper exam, the teacher marks the sheet and a secretary may type the marks. `gradedBy` is the teacher and `enteredBy` is the secretary. Leave `enteredBy` empty when the same person did both.
