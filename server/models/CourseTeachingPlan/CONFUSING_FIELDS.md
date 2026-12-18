# CourseTeachingPlanModel: fields that might confuse you

Versioned units, topics and activities of an offering.

## 1. `units[]._id`

Other models point to a unit by this id (ClassSession, materials, assessments), always together with this plan's id. When a new plan version is cloned, unchanged units keep their id.

## 2. `learningOutcomeIds`

Ids of items in `CourseVersion.learningOutcomes[]`, so no `ref`. They say which outcomes each unit covers; see the "Learning outcomes in units" section of `README.md` for an example and how to read them.

## 3. `version` and `status`

Only one plan per workspace is `published`; a change creates a new version and the old one becomes `superseded`.

## 4. `approvalWorkflowInstanceId`

Only used if the department must approve the plan.

## 5. Unit dates vs activity schedule

`plannedStartDate`/`plannedEndDate` cover the whole unit. Exact times are in `activities[].schedule[]` (`plannedStartAt`/`plannedEndAt`, UTC), one entry per occurrence. Activities and schedules are optional. `schedule[].classSessionId` links a planned occurrence to the real ClassSession. See "Units and activities" in `README.md`.
