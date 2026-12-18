# CourseLearningMaterialModel: fields that might confuse you

One resource: file, link, note or video.

## 1. `familyId` / `version` / `current`

Every version of a material shares `familyId` (the first version's id). The live one has `current: yes`.

## 2. No `scheduled` status

A material is `published` with a future `availableFrom`; students see it from that date.

## 3. `audience.classGroupIds`

Empty means every enrolled student.

## 4. `teachingAssignmentId`

The instructor's assignment used to create it, proving they were allowed to.

## 5. `filePaths`

Private paths served through a permission check, not public links.

## 6. `courseTeachingPlanId` + `teachingPlanUnitId`

Read them together. The unit is an item inside the plan's `units[]` array, so `teachingPlanUnitId` has no `ref` and only makes sense with the plan version in `courseTeachingPlanId`.
