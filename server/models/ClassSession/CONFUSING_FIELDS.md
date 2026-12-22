# ClassSessionModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Timetable entry or session?

The entry is a pattern: every Monday. The session is one date. A 15-week term gives one entry and about 15 sessions.

## 2. `status` and `attendance.state`

The first is about the class, the second about recording attendance. A `held` class can still have attendance `open`.

## 3. `closed` can mean "not started"

It is the default. Look at `openedAt`: empty means attendance was never opened.

## 4. Times are UTC

08:30 in Addis Ababa is stored as 05:30Z. Convert before showing.

## 5. Plan and unit belong together

`teachingPlanUnitId` has no `ref`. Load the plan in `courseTeachingPlanId`, then `plan.units.id(teachingPlanUnitId)`.
