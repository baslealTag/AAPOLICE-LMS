# AssessmentModel: fields that might confuse you

The stable activity: quiz, test, exam, assignment or practice.

## 1. Assessment vs AssessmentVersion

Assessment is the activity's identity. Its questions, timing and rules live in versions. `currentVersionId` is the live one.

## 2. `purpose` vs `contribution`

Purpose is the kind of activity. Contribution is whether it counts toward the grade. A quiz can be marked or practice.

## 3. `schemeComponentId`

Has no `ref`. It is the `_id` of one item in the scheme's `components[]`. Required only when marked.

## 4. `teachingAssignmentId`

The author's teaching assignment, proving they may create assessments.

## 5. `courseTeachingPlanId` + `teachingPlanUnitId`

Read them together. The unit is an item inside the plan's `units[]` array, so `teachingPlanUnitId` has no `ref` and only makes sense with the plan version in `courseTeachingPlanId`.
