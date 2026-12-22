# CourseTeachingPlanModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Units are referred to by a pair of ids

Other models store `courseTeachingPlanId` **and** `teachingPlanUnitId`. The second has no `ref`: load the plan, then `plan.units.id(teachingPlanUnitId)`.

## 2. Dates on the unit, times in the schedule

`plannedStartDate` and `plannedEndDate` cover the whole unit. Exact hours are in `activities[].schedule[]`, in UTC.

## 3. The plan is not the timetable

TimetableEntry says when the class meets. This says **what** is taught when. What really happened is ClassSession.

## 4. `superseded` and `retired`

Other versioned models say `retired`. Here an old version is `superseded`: replaced by a newer one.

## 5. `learningOutcomeIds` have no `ref`

See "Learning outcomes in units" in the README for a full example.
