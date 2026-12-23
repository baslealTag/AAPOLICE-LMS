# StudentAssessmentAssignmentModel

Gives one assessment to one student, with any personal arrangement such as extra time.

## Who uses it and when

- **Publishing an assessment** creates one for every student in the audience.
- **Instructors** add extensions or excuse a student.
- **Attempts** belong to it.

## Example

```js
{ assessmentId: quiz1, assessmentVersionId: quiz1v1, studentId: abebeStudent, studentCourseRegistrationId: abebeMath201,
  overrides: { extraMinutes: 10, reason: { en: "Visual impairment" }, approvedBy: hanaUser }, attemptsUsed: 0, status: "assigned" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `assessmentId` | id of [AssessmentModel](../Assessment/README.md) |  |  | The assessment. |
| `assessmentVersionId` | id of [AssessmentVersionModel](../AssessmentVersion/README.md) |  |  | The exact version given. |
| `studentId` | id of [StudentModel](../Student/README.md) |  |  | The student. |
| `studentCourseRegistrationId` | id of [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) |  |  | Registration that entitles the student. |
| `courseOfferingId` | id of [CourseOfferingModel](../CourseOffering/README.md) |  |  | The section, copied for searching. |
| `classGroupId` | id of [StudentClassGroupModel](../StudentClassGroup/README.md) |  |  | The class, copied for searching. |
| `overrides` | object, see below |  |  | Personal rules that replace the version's. |
| `attemptsUsed` | number |  | `0` | Attempts started. Counted by the system. |
| `status` | `assigned` \| `excused` \| `absent` \| `revoked` \| `completed` |  | `assigned` | See Lifecycle. |
| `current` | `yes` \| `no` |  | `yes` | `no` when replaced by an assignment to a newer version. |
| `assignedAt` | date |  |  | When it was given. |
| `assignedBy` | id of [UserModel](../User/README.md) |  |  | Who gave it. May be empty when the system did. |
| `revokedReason` | Amharic + English text |  |  | Why it was taken away. |

### `overrides`

Personal rules that replace the version's. Missing when there are none.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `availableFrom` | date |  |  | Own opening time. |
| `availableUntil` | date |  |  | Own closing time. |
| `dueAt` | date |  |  | Own deadline. |
| `extraMinutes` | number |  |  | Minutes added to the time limit. |
| `maximumAttempts` | number |  |  | Own number of attempts. |
| `reason` | Amharic + English text |  |  | Why. |
| `approvedBy` | id of [UserModel](../User/README.md) |  |  | Who allowed it. |
| `approvedAt` | date |  |  | When. |

## Lifecycle

| Status | Meaning |
| --- | --- |
| `assigned` | Must be done |
| `completed` | Done |
| `excused` | Does not have to do it |
| `absent` | Did not come. Staff must still decide what happens |
| `revoked` | Taken away, for example after dropping the course |

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `assessmentId`, `studentId` | **Unique**, only when `current` is `yes` | A student has an assessment once. |
| `tenantId`, `studentId`, `status`, `overrides.dueAt` | Lookup | A student's open work. |
| `tenantId`, `assessmentVersionId`, `status` | Lookup | Everyone who got a version. |
| `tenantId`, `studentCourseRegistrationId` | Lookup | All assessments of a student in a course. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `assessmentId` | [AssessmentModel](../Assessment/README.md) |
| `assessmentVersionId` | [AssessmentVersionModel](../AssessmentVersion/README.md) |
| `studentId` | [StudentModel](../Student/README.md) |
| `studentCourseRegistrationId` | [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) |
| `courseOfferingId` | [CourseOfferingModel](../CourseOffering/README.md) |
| `classGroupId` | [StudentClassGroupModel](../StudentClassGroup/README.md) |
| `overrides.approvedBy` | [UserModel](../User/README.md) |
| `assignedBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [AssessmentAttemptModel](../AssessmentAttempt/README.md) | `assignmentId` |
| [AssessmentResultModel](../AssessmentResult/README.md) | `assignmentId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- The registration must be `enrolled` when it is given.
- An `absent` student has no attempt and no mark. The course grade must wait until staff excuse them, give 0, or set a new date.
- A student who joins late should get the assessments that are still open.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 08b question banks and assessments](../designs/BATCH_08B_QUESTION_BANKS_AND_ASSESSMENTS.md)
- [Plan for paper assessments](../designs/PAPER_ASSESSMENTS.md)
