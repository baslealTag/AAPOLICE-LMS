# LearningSpaceModel: fields that might confuse you

A room, lab or virtual space.

## 1. `capacity` vs `examCapacity`

Normal seats vs seats when students sit apart for exams.

## 2. `campusId` vs `organizationUnitId`

Where the room is vs which department owns it (for a department lab).

## 3. `bookable`

Whether it can be used for timetabling, separate from `status`.

## 4. `virtualMeetingUrl`

Only for `spaceType: virtual`.
