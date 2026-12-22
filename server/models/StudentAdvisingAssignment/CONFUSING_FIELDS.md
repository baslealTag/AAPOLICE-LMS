# StudentAdvisingAssignmentModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. A student may match several assignments

The most specific one wins:
```text
1. enrollment   (this student personally)
2. class_group  (the student's class)
3. cohort       (the intake and program)
```
At the same level, an active substitute wins over the person they replace.

## 2. `scopeType` decides which target counts

With `scopeType: "class_group"` only `classGroupId` is read. The schema does not stop someone filling the others by mistake.

## 3. Changing advisor does not move open requests

A CourseSelectionRequest keeps the advisor it was sent to. The new advisor gets only new requests.

## 4. Not the same as teaching

The advisor of a class need not teach it. Teaching is TeachingAssignment.
