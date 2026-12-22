# AcademicTermModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Two different meanings of `endDate`

| Field | Is that day included? |
| --- | --- |
| Term `endDate` | No, it is the day after |
| `events[].endDate` | Yes, it is the last day of the event |

## 2. An event called "Registration" does not open registration

Events are only for display. What lets students register is a window in RegistrationCampaign. Keep the dates consistent by hand.

## 3. Term number and study year are different

"Term 1" is the first semester of the calendar. A fourth-year student is also in term 1. Which semester of the program a student is in comes from the curriculum's `studyPeriods`.

## 4. Sort by date, not by number

Extra terms have no `regularTermNumber`, so sorting by it puts summer in the wrong place.
