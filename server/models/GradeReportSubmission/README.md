# GradeReportSubmissionModel

One course section's grade sheet, sent by the instructor for approval. When it is approved and applied, all grades on it become official.

## Who uses it and when

- **The instructor** with `submitGrades: "yes"` in their TeachingAssignment sends it.
- **The head of the offering unit** and others in the route approve or reject it.
- **The grade service** then marks the CourseResults approved.

## Example

```js
{ courseOfferingId: math201A, academicTermId: s1_2026, offeringUnitId: mathematicsDept, teachingAssignmentId: drAbebeMath201A,
  submissionType: "regular", attemptNumber: 2, previousSubmissionId: attempt1,
  entries: [ { courseResultId: abebeResultV1, studentId: abebeStudent, resultVersion: 1, roundedScore: 86, gradeLabel: "A-", gradePoint: 3.75 } /* 59 more */ ],
  summary: { enrolledCount: 60, gradedCount: 60, passedCount: 55, failedCount: 5, averageScore: 71.4 },
  status: "applied", current: "yes" }
```
Attempt 1 had 58 grades. The department head rejected it because 2 students were missing.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `courseOfferingId` | id of [CourseOfferingModel](../CourseOffering/README.md) | yes |  | The section. |
| `academicTermId` | id of [AcademicTermModel](../AcademicTerm/README.md) | yes |  | The term, copied from the offering. |
| `offeringUnitId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) | yes |  | Unit whose head approves, copied from the offering. |
| `teachingAssignmentId` | id of [TeachingAssignmentModel](../TeachingAssignment/README.md) | yes |  | The assignment that lets the instructor send grades. |
| `submissionType` | `regular` \| `supplementary` |  | `regular` | `regular` = the main sheet, `supplementary` = students left out of an approved sheet. |
| `attemptNumber` | number |  | `1` | 1, 2, 3 … for the sheets of the section, counted separately for each `submissionType`. |
| `previousSubmissionId` | id of [GradeReportSubmissionModel](../GradeReportSubmission/README.md) |  |  | The rejected sheet this one corrects. |
| `entries[]` | list of objects, see below |  |  | Copy of every grade on the sheet when it was sent. |
| `summary` | object, see below |  |  | Numbers for the approver. |
| `note` | Amharic + English text |  |  | The instructor's message to the approver. |
| `attachmentPaths[]` | list of: text |  |  | Paths of private files, such as a signed paper sheet. |
| `dueAt` | date |  |  | Deadline for sending grades, copied from the term calendar. |
| `submittedAt` | date |  |  | When it was sent. |
| `submittedBy` | id of [UserModel](../User/README.md) |  |  | Who sent it. |
| `withdrawnAt` | date |  |  | When the instructor took it back. |
| `workflowDefinitionId` | id of [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |  |  | Approval route used. |
| `workflowInstanceId` | id of [WorkflowInstanceModel](../WorkflowInstance/README.md) |  |  | The running approval. |
| `application` | object, see below |  |  | Making the grades official, a separate step after approval. |
| `publishedAt` | date |  |  | From when students may see the grades. |
| `status` | `draft` \| `submitted` \| `under_review` \| `approved` \| `rejected` \| `withdrawn` \| `applied` \| `failed` |  | `draft` | See Lifecycle. |
| `current` | `yes` \| `no` |  | `yes` | `no` once rejected, withdrawn or replaced. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `entries[]`

Copy of every grade on the sheet when it was sent.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `courseResultId` | id of [CourseResultModel](../CourseResult/README.md) |  |  | The exact grade version. |
| `studentCourseRegistrationId` | id of [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) |  |  | The student's course registration. |
| `studentId` | id of [StudentModel](../Student/README.md) |  |  | The student. |
| `resultVersion` | number |  |  | `version` of that CourseResult when sent. |
| `roundedScore` | number |  |  | Score out of 100. |
| `gradeLabel` | text |  |  | Letter. |
| `gradePoint` | number |  |  | Points. |

### `summary`

Numbers for the approver. Calculated by the system.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `enrolledCount` | number |  |  | Students who should have a grade. |
| `gradedCount` | number |  |  | Students who have one. |
| `specialGradeCount` | number |  |  | Special grades such as I and W. |
| `passedCount` | number |  |  | Students who passed. |
| `failedCount` | number |  |  | Students who failed. |
| `averageScore` | number |  |  | Class average. |
| `gradeDistribution[]` | list of objects, see below |  |  | How many students got each grade. |

### `summary.gradeDistribution[]`

How many students got each grade.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `gradeLabel` | text |  |  | The letter. |
| `count` | number |  |  | Number of students. |

### `application`

Making the grades official, a separate step after approval.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `idempotencyKey` | text |  |  | Key that makes a repeat safe. |
| `appliedAt` | date |  |  | When the grades became official. |
| `appliedBy` | id of [UserModel](../User/README.md) |  |  | Who or what did it. |
| `failureReasons[]` | list of: text |  |  | Why it did not work. |

## Lifecycle

| Status | Meaning | Grades |
| --- | --- | --- |
| `draft` | Being prepared | `calculated` |
| `submitted`, `under_review` | Waiting for approval | `submitted` |
| `approved` | Approver agreed | still `submitted` |
| `applied` | Done | `approved`, official |
| `failed` | Making them official did not work; try again | still `submitted` |
| `rejected`, `withdrawn` | Closed, `current: "no"` | to be corrected |

A closed sheet is never reopened. A correction is a new sheet.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `courseOfferingId`, `submissionType` | **Unique**, only when `current` is `yes` and `submissionType` is `regular` and `courseOfferingId` is set | Only one live regular sheet per section. Any number of supplementary ones. |
| `tenantId`, `courseOfferingId`, `submissionType`, `attemptNumber` | **Unique**, only when `courseOfferingId` is set | Attempt numbers do not repeat within one type of sheet. |
| `tenantId`, `academicTermId`, `offeringUnitId`, `status` | Lookup | A department's sheets in a term. |
| `tenantId`, `entries.courseResultId` | Lookup | The sheet a grade was on. |
| `tenantId`, `workflowInstanceId` | **Unique**, only when `workflowInstanceId` is set | One approval belongs to one sheet. |
| `tenantId`, `application.idempotencyKey` | **Unique**, only when `application.idempotencyKey` is set | The same sheet is applied once. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `courseOfferingId` | [CourseOfferingModel](../CourseOffering/README.md) |
| `academicTermId` | [AcademicTermModel](../AcademicTerm/README.md) |
| `offeringUnitId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `teachingAssignmentId` | [TeachingAssignmentModel](../TeachingAssignment/README.md) |
| `previousSubmissionId` | [GradeReportSubmissionModel](../GradeReportSubmission/README.md) |
| `entries[].courseResultId` | [CourseResultModel](../CourseResult/README.md) |
| `entries[].studentCourseRegistrationId` | [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) |
| `entries[].studentId` | [StudentModel](../Student/README.md) |
| `submittedBy` | [UserModel](../User/README.md) |
| `workflowDefinitionId` | [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |
| `workflowInstanceId` | [WorkflowInstanceModel](../WorkflowInstance/README.md) |
| `application.appliedBy` | [UserModel](../User/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [GradeReportSubmissionModel](../GradeReportSubmission/README.md) | `previousSubmissionId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Before applying, compare each `resultVersion` with the live CourseResult. If one differs, mark the sheet `failed`.
- An instructor may not approve their own sheet.
- Change all grades in one transaction.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 09 grade submission and appeals](../designs/BATCH_09_GRADE_SUBMISSION_AND_APPEALS.md)
