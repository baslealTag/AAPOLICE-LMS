# AttendanceRecordModel

One student's attendance in one class session: present, late, absent or excused, with every later correction.

## Who uses it and when

- **Instructors** record it, or **students** check in with a code or QR.
- **Whoever approves excuses** updates it.
- **Reports** calculate attendance percentages.

## Example

```js
{ classSessionId: math201Sept14, studentCourseRegistrationId: abebeMath201, studentId: abebeStudent, status: "excused",
  excuse: { reason: { en: "Clinic visit" }, evidencePaths: ["/private/excuses/77.pdf"], approvedBy: hanaUser },
  corrections: [ { previousStatus: "absent", newStatus: "excused", changedBy: hanaUser, changedAt: "2026-09-16T08:00Z" } ] }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `classSessionId` | id of [ClassSessionModel](../ClassSession/README.md) |  |  | The session. |
| `studentCourseRegistrationId` | id of [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) |  |  | The student's registration in the course. |
| `studentId` | id of [StudentModel](../Student/README.md) |  |  | The student, copied for searching. |
| `courseOfferingId` | id of [CourseOfferingModel](../CourseOffering/README.md) |  |  | The section, copied for searching. |
| `status` | `present` \| `late` \| `absent` \| `excused` |  |  | The attendance now in force. |
| `minutesLate` | number |  |  | How late, when `late`. |
| `excuse` | object, see below |  |  | Reason and proof for an absence. |
| `method` | `manual` \| `code` \| `qr` \| `import` |  |  | How it was recorded. |
| `recordedBy` | id of [UserModel](../User/README.md) |  |  | Who recorded it. For self check-in, the student. |
| `recordedAt` | date |  |  | When. |
| `corrections[]` | list of objects, see below |  |  | Every change after the first record, oldest first. |

### `excuse`

Reason and proof for an absence. Missing when there is none.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `reason` | Amharic + English text |  |  | The reason. |
| `evidencePaths[]` | list of: text |  |  | Paths of private files. |
| `approvedBy` | id of [UserModel](../User/README.md) |  |  | Who accepted it. |
| `approvedAt` | date |  |  | When. |

### `corrections[]`

Every change after the first record, oldest first.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `previousStatus` | `present` \| `late` \| `absent` \| `excused` |  |  | Before. |
| `newStatus` | `present` \| `late` \| `absent` \| `excused` |  |  | After. |
| `changedBy` | id of [UserModel](../User/README.md) |  |  | Who changed it. |
| `changedAt` | date |  |  | When. |
| `reason` | Amharic + English text |  |  | Why. |

## Lifecycle

No separate status flow. `status` can be corrected; each correction updates `status` **and** adds an entry to `corrections`.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `classSessionId`, `studentCourseRegistrationId` | **Unique** | One record per student per session. |
| `tenantId`, `studentId`, `courseOfferingId`, `status` | Lookup | A student's attendance rate in a course. |
| `tenantId`, `courseOfferingId`, `classSessionId` | Lookup | The attendance sheet of a section. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `classSessionId` | [ClassSessionModel](../ClassSession/README.md) |
| `studentCourseRegistrationId` | [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) |
| `studentId` | [StudentModel](../Student/README.md) |
| `courseOfferingId` | [CourseOfferingModel](../CourseOffering/README.md) |
| `excuse.approvedBy` | [UserModel](../User/README.md) |
| `recordedBy` | [UserModel](../User/README.md) |
| `corrections[].changedBy` | [UserModel](../User/README.md) |

No other model points to this one.

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- The registration must be for the same offering as the session.
- Do not change `status` after locking without adding a correction.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 07 timetables and attendance](../designs/BATCH_07_TIMETABLES_AND_ATTENDANCE.md)
