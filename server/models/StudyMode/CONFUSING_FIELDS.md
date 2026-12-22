# StudyModeModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `code` and `name`

`code` is for programs and imports and should not change. `name` is what people see and may be corrected or translated. `Evening` and `evening` are the same code, because it is stored in lowercase.

## 2. Study mode or program type?

Study mode = **when and how** students attend (evening). Program type = **what kind** of award it is (degree, diploma). "Evening degree" is one of each.

## 3. Changing a student's mode

An enrollment keeps only the current mode. If a student moves from evening to regular and the history matters, record it separately, for example in AuditLog.
