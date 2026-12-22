# AssessmentModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Assessment, version, assignment, attempt

| Model | Example |
| --- | --- |
| Assessment | Quiz 1 |
| AssessmentVersion | Quiz 1 with these 10 questions and 20 minutes |
| StudentAssessmentAssignment | Quiz 1 given to Abebe |
| AssessmentAttempt | Abebe's first try |

## 2. `purpose` and `contribution` are independent

A quiz can be only for practice, and an assignment can count for the grade.

## 3. `active` does not mean open

Look at `AssessmentVersion.timing`.

## 4. Ids without a `ref`

`schemeComponentId` is an item in the scheme, and `teachingPlanUnitId` an item in the plan. Load the parent, then use `.id(…)`.
