# StudentServiceRequestModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. What does **not** belong here

| Request | Model |
| --- | --- |
| transcript or letter | DocumentIssuanceRequest |
| dormitory place | HousingApplication |
| grade appeal | GradeChangeRequest |
| add or drop a course | CourseSelectionRequest |
| coming back after a suspension or withdrawal | ReadmissionRequest |

A **repair** in the dormitory does belong here.

## 2. Asked for and allowed dates

Abebe asks for leave from September to July (`requestedFrom`, `requestedUntil`). Only one semester is allowed (`approvedFrom`, `approvedUntil`). Always use the approved dates.

## 3. `rejected` and `not_possible`

Rejected: the office refused. `resolution.outcome: "not_possible"`: it accepted the request, but could not do it.

## 4. `handlingUnitId` and `assignedPositionId`

First an office, then one person. The second is a UserPosition, not a User.

## 5. Resolving changes nothing else by itself

An approved leave does not put the student on leave. The service must do that.

## 6. `dueAt` is for the office

It is not a deadline for the student.
