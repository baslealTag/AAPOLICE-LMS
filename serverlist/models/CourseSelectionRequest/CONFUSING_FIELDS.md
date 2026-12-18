# CourseSelectionRequestModel: fields that might confuse you

One course change request in a term: custom, add or drop.

## 0. `requestType`

- `custom`: the student chooses their own full load instead of the class group's normal load. Only `additions` is filled.
- `add`: adds courses to the registered load. Only `additions` is filled. A repeater adds the failed course (for example MATH201); the new StudentCourseRegistration gets `attemptNumber: 2`.
- `drop`: drops registered courses. Only `removals` is filled.

The schema does not check which arrays are filled; controllers must. A swap is two requests, a `drop` and an `add`.

## 1. `additions` / `removals` / `resultingLoad`

Additions and removals are the change. `resultingLoad` is the whole course list after the change. Credit limits are checked against `resultingCredits`, not just the added courses.

## 2. Same shape, different meaning

All three arrays use the same item shape. `studentCourseRegistrationId` is filled for courses already registered; `courseOfferingId` for new ones.

## 3. `attemptNumber` / `previousRequestId`

`attemptNumber` counts the add/drop requests of one term registration (1, 2, 3...), and is unique within it. A rejected request is never reopened: the student submits the next number and `previousRequestId` points to the rejected one. A second, unrelated add/drop later in the window also takes the next number but has no `previousRequestId`.

## 4. `approved` vs `applied` vs `failed`

`approved` = all approvals done. `applied` = the change was made to course registrations. `failed` = a final check failed (full section, limit) and nothing changed; reasons are in `application.failureReasons`.

## 5. `advisingAssignmentId`

The advisor the request was routed to, kept even if the advisor changes later.

## 6. `creditLimitSnapshot`

The limit at submission time, for history.

## 7. `requirementId`

Has no `ref`. It is the `_id` of one item in `CurriculumVersion.requirements[]`, so it needs the matching `curriculumVersionId` next to it. Credits come from that requirement, not from the course.
