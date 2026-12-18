# ClassSessionModel: fields that might confuse you

One dated class meeting.

## 1. ClassSession vs TimetableEntry

The entry is the weekly pattern; a session is one real meeting on one date. Sessions are generated from entries, or added by hand for a make-up class (then `timetableEntryId` is empty).

## 2. `startsAt` / `endsAt`

Real dates and times stored in UTC, unlike the minutes in TimetableEntry.

## 3. `teachingAssignmentId`

Who actually taught this session, which may be a substitute.

## 4. `rescheduled` vs `cancelled`

Rescheduled points to the new session in `rescheduledToId`; cancelled has none.

## 5. `status` vs `attendance.state`

`status` is whether the class happened. `attendance.state` is whether attendance taking is open, closed or locked.

## 6. `courseTeachingPlanId` + `teachingPlanUnitId`

Read them together. The unit is an item inside the plan's `units[]` array, so `teachingPlanUnitId` has no `ref` and only makes sense with the plan version in `courseTeachingPlanId`.
