# CourseSelectionRequestModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. One request type per request

A swap is a `drop` and an `add`, two records. Send first the one that keeps the total inside the limits. The schema does not check which lists are filled.

## 2. Three lists with the same fields

| List | Contains |
| --- | --- |
| `additions` | what changes: new courses |
| `removals` | what changes: courses leaving |
| `resultingLoad` | everything after the change |

`studentCourseRegistrationId` is filled for courses the student already has.

## 3. `approved`, `applied`, `failed`

Hana's request is approved on Monday. On Tuesday the last seat is taken by someone else. When the system tries to apply it, the request becomes `failed` and `application.failureReasons` says the section is full.

## 4. `attemptNumber` counts requests, not corrections

A second, unrelated `add` later in the window also gets the next number. Only `previousRequestId` shows that one request corrects another.

## 5. `application` is not an admission application

It is the record of **applying** the change.

## 6. Which advisor?

The one when the request was sent. A later change of advisor does not move it.

## 7. How are the credit rules decided?

See "Credit limit and add/drop logic" in [StudentTermRegistration](../StudentTermRegistration/README.md) for worked examples.
