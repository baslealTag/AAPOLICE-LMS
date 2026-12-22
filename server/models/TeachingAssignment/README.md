# TeachingAssignmentModel

Says that a staff member teaches, assists or marks one course offering, and exactly what they are allowed to do in it.

## Who uses it and when

- **The department head** assigns staff before the term.
- **E-learning, attendance and grading** check it before allowing any action.

## Example

```js
{ courseOfferingId: math201A, userPositionId: hanaLecturer, userId: hanaUser, role: "primary_instructor",
  permissions: { manageMaterials: "yes", manageAssessments: "yes", grade: "yes", submitGrades: "yes", takeAttendance: "yes" },
  workloadHours: 4, status: "active" }
```
A grader on the same course has a second record with only `grade: "yes"`.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `courseOfferingId` | id of [CourseOfferingModel](../CourseOffering/README.md) |  |  | The offering. |
| `userPositionId` | id of [UserPositionModel](../UserPosition/README.md) |  |  | The staff appointment used. |
| `userId` | id of [UserModel](../User/README.md) |  |  | That person's account, copied for quick checks. |
| `role` | `primary_instructor` \| `co_instructor` \| `lab_instructor` \| `tutor` \| `teaching_assistant` \| `grader` |  |  | Their part in the course. |
| `components[]` | list of: `lecture` \| `lab` \| `tutorial` \| `practical` |  |  | Parts they teach. Empty means all. |
| `classGroupIds[]` | list of: id of [StudentClassGroupModel](../StudentClassGroup/README.md) |  |  | Classes they teach. Empty means all classes of the offering. |
| `permissions` | object, see below |  |  | What they may do in this offering. |
| `workloadHours` | number |  |  | Hours counted as workload. |
| `startDate` | date |  |  | First day. |
| `endDate` | date |  |  | Last day. |
| `substituteForId` | id of [TeachingAssignmentModel](../TeachingAssignment/README.md) |  |  | The assignment being covered, for a temporary replacement. |
| `status` | `active` \| `ended` \| `cancelled` |  | `active` | `active`, `ended` or `cancelled`. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `assignedBy` | id of [UserModel](../User/README.md) |  |  | Who made the assignment. |

### `permissions`

What they may do in this offering. All are `no` unless set.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `manageMaterials` | `yes` \| `no` |  | `no` | Upload and edit course materials. |
| `manageAssessments` | `yes` \| `no` |  | `no` | Create quizzes, tests and assignments. |
| `grade` | `yes` \| `no` |  | `no` | Mark students' work. |
| `submitGrades` | `yes` \| `no` |  | `no` | Send the official grade report. |
| `takeAttendance` | `yes` \| `no` |  | `no` | Record attendance. |

## Lifecycle

`active` → `ended` when the work is over, or `cancelled` if it was a mistake. Keep the record, because marks and materials refer to it. To change the primary instructor, end the old assignment before adding the new one.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `courseOfferingId`, `status`, `role` | Lookup | Staff of a course. |
| `tenantId`, `userPositionId`, `status` | Lookup | Courses taught under an appointment. |
| `tenantId`, `userId`, `status`, `startDate` | Lookup | "My courses", newest first. |
| `tenantId`, `courseOfferingId`, `role` | **Unique**, only when `role` is `primary_instructor` and `status` is `active` and `courseOfferingId` is set | Only one active primary instructor per offering. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `courseOfferingId` | [CourseOfferingModel](../CourseOffering/README.md) |
| `userPositionId` | [UserPositionModel](../UserPosition/README.md) |
| `userId` | [UserModel](../User/README.md) |
| `classGroupIds[]` | [StudentClassGroupModel](../StudentClassGroup/README.md) |
| `substituteForId` | [TeachingAssignmentModel](../TeachingAssignment/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `assignedBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [TeachingAssignmentModel](../TeachingAssignment/README.md) | `substituteForId` |
| [TimetableEntryModel](../TimetableEntry/README.md) | `teachingAssignmentIds[]` |
| [ClassSessionModel](../ClassSession/README.md) | `teachingAssignmentId` |
| [CourseLearningMaterialModel](../CourseLearningMaterial/README.md) | `teachingAssignmentId` |
| [AssessmentModel](../Assessment/README.md) | `teachingAssignmentId` |
| [AssessmentGradingRecordModel](../AssessmentGradingRecord/README.md) | `teachingAssignmentId` |
| [GradeReportSubmissionModel](../GradeReportSubmission/README.md) | `teachingAssignmentId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- The position must be active with `courseEligible: "yes"`.
- `userId` must be the position's `userID`.
- The service must fill the permissions that suit the role; the schema leaves them all at `no`.
- `classGroupIds` must be among the offering's own.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 05 course delivery and advising](../designs/BATCH_05_COURSE_DELIVERY_AND_ADVISING.md)
