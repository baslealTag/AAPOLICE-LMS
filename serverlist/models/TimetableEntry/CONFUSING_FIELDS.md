# TimetableEntryModel: fields that might confuse you

A weekly slot for an offering.

## 1. `startMinute` / `endMinute`

Minutes from midnight in local time, not dates: 510 = 08:30, 600 = 10:00. Actual dated meetings are ClassSessions.

## 2. `dayOfWeek`

1 = Monday ... 7 = Sunday.

## 3. `weekInterval`

1 = every week, 2 = every other week.

## 4. `version` / `previousEntryId`

Changing a published slot creates a new entry, so past sessions keep pointing at the old one.

## 5. Empty `classGroupIds`

Means all of the offering's class groups.
