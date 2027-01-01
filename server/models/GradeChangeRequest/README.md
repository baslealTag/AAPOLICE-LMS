# GradeChangeRequestModel

A request to change one approved course grade: a student's appeal, an instructor's correction, or finishing an Incomplete.

## Who uses it and when

- **The student** appeals, or **the instructor** corrects or completes.
- **Department head, dean** or others in the route decide.
- **The grade service** creates the new CourseResult version.

## Example

```js
{ requestNumber: "GC-2026-0031", requestType: "student_appeal", courseResultId: hanaMath201V1, reasonCategory: "calculation_error",
  currentGrade: { resultVersion: 1, roundedScore: 74, gradeLabel: "B", gradePoint: 3.0 },
  proposedGrade: { roundedScore: 81, gradeLabel: "A-", gradePoint: 3.75 },
  application: { resultingCourseResultId: hanaMath201V2 }, status: "applied", open: "no" }
```
Hana's final exam total was added wrongly. Version 2 has A-, and version 1 stays as `superseded`.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `requestNumber` | text |  |  | Number people use. Given by the system. Its look is set in [RecordNumberFormatModel](../RecordNumberFormat/README.md). |
| `requestType` | `student_appeal` \| `instructor_correction` \| `incomplete_completion` | yes |  | Who asks and why: appeal, correction, or completing an I. |
| `courseResultId` | id of [CourseResultModel](../CourseResult/README.md) | yes |  | The exact approved grade version in question. |
| `studentCourseRegistrationId` | id of [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) | yes |  | The course registration. |
| `studentId` | id of [StudentModel](../Student/README.md) | yes |  | The student. |
| `courseOfferingId` | id of [CourseOfferingModel](../CourseOffering/README.md) | yes |  | The section, copied for searching. |
| `academicTermId` | id of [AcademicTermModel](../AcademicTerm/README.md) | yes |  | The term, copied for searching. |
| `requestedBy` | id of [UserModel](../User/README.md) | yes |  | Who sent it. |
| `reasonCategory` | `calculation_error` \| `data_entry_error` \| `missing_assessment` \| `marking_dispute` \| `incomplete_work_submitted` \| `other` |  |  | Kind of reason. |
| `reason` | Amharic + English text |  |  | Explanation. |
| `disputedAssessmentResultIds[]` | list of: id of [AssessmentResultModel](../AssessmentResult/README.md) |  |  | The assessments in question. Empty means the whole grade. |
| `attachmentEvidence[]` | list of: text |  |  | Paths of private files. |
| `currentGrade` | object, see below |  |  | The grade when the request was sent, copied. |
| `proposedGrade` | object, see below |  |  | The new grade suggested. |
| `filingDeadlineAt` | date |  |  | Last moment to send it. |
| `submittedAt` | date |  |  | When it was sent. |
| `withdrawnAt` | date |  |  | When it was taken back. |
| `attemptNumber` | number |  | `1` | 1, 2, 3 … for this course registration. |
| `previousRequestId` | id of [GradeChangeRequestModel](../GradeChangeRequest/README.md) |  |  | The earlier request it follows. |
| `workflowDefinitionId` | id of [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |  |  | Approval route used. |
| `workflowInstanceId` | id of [WorkflowInstanceModel](../WorkflowInstance/README.md) |  |  | The running approval. |
| `decision` | object, see below |  |  | The answer. |
| `application` | object, see below |  |  | Changing the grade, a separate step after approval. |
| `status` | `draft` \| `submitted` \| `under_review` \| `approved` \| `rejected` \| `withdrawn` \| `applied` \| `failed` |  | `draft` | See Lifecycle. |
| `open` | `yes` \| `no` |  | `yes` | `yes` while the request can still change the grade. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `currentGrade`

The grade when the request was sent, copied.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `resultVersion` | number |  |  | Its version. |
| `roundedScore` | number |  |  | Score. |
| `gradeLabel` | text |  |  | Letter. |
| `gradePoint` | number |  |  | Points. |

### `proposedGrade`

The new grade suggested. Filled by the instructor or reviewer, never by the student.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `totalScore` | number |  |  | New total. |
| `roundedScore` | number |  |  | New rounded score. |
| `gradeBandId` | id (no `ref`) |  |  | An item in the grading scale's `bands[]`. |
| `specialGradeId` | id (no `ref`) |  |  | An item in the grading scale's `specialGrades[]`. |
| `gradeLabel` | text |  |  | Letter. |
| `gradePoint` | number |  |  | Points. |

### `decision`

The answer.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `decidedAt` | date |  |  | When. |
| `decidedBy` | id of [UserModel](../User/README.md) |  |  | Who. |
| `note` | Amharic + English text |  |  | Explanation shown to the student. |

### `application`

Changing the grade, a separate step after approval.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `idempotencyKey` | text |  |  | Key that makes a repeat safe. |
| `resultingCourseResultId` | id of [CourseResultModel](../CourseResult/README.md) |  |  | The new grade version. |
| `affectedDocumentIds[]` | list of: id of [IssuedDocumentModel](../IssuedDocument/README.md) |  |  | Transcripts already given out with the old grade. |
| `appliedAt` | date |  |  | When. |
| `appliedBy` | id of [UserModel](../User/README.md) |  |  | Who or what did it. |
| `failureReasons[]` | list of: text |  |  | Why it did not work. |

## Lifecycle

| Status | Meaning | `open` |
| --- | --- | --- |
| `draft`, `submitted`, `under_review` | Not decided | `yes` |
| `approved` | Agreed; grade **not** changed yet | `yes` |
| `applied` | New CourseResult version exists | `no` |
| `failed` | Changing did not work; try again | `yes` |
| `rejected`, `withdrawn` | Closed without change | `no` |

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `requestNumber` | **Unique**, only when `requestNumber` is set | Numbers do not repeat. |
| `tenantId`, `studentCourseRegistrationId` | **Unique**, only when `open` is `yes` and `studentCourseRegistrationId` is set | Only one open request for a grade. |
| `tenantId`, `courseResultId` | Lookup | Requests about a grade version. |
| `tenantId`, `studentId`, `status` | Lookup | A student's requests. |
| `tenantId`, `courseOfferingId`, `status` | Lookup | Requests for a section. |
| `tenantId`, `academicTermId`, `status` | Lookup | Requests in a term. |
| `tenantId`, `workflowInstanceId` | **Unique**, only when `workflowInstanceId` is set | One approval belongs to one request. |
| `tenantId`, `application.idempotencyKey` | **Unique**, only when `application.idempotencyKey` is set | The same change is applied once. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `courseResultId` | [CourseResultModel](../CourseResult/README.md) |
| `studentCourseRegistrationId` | [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) |
| `studentId` | [StudentModel](../Student/README.md) |
| `courseOfferingId` | [CourseOfferingModel](../CourseOffering/README.md) |
| `academicTermId` | [AcademicTermModel](../AcademicTerm/README.md) |
| `requestedBy` | [UserModel](../User/README.md) |
| `disputedAssessmentResultIds[]` | [AssessmentResultModel](../AssessmentResult/README.md) |
| `previousRequestId` | [GradeChangeRequestModel](../GradeChangeRequest/README.md) |
| `workflowDefinitionId` | [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |
| `workflowInstanceId` | [WorkflowInstanceModel](../WorkflowInstance/README.md) |
| `decision.decidedBy` | [UserModel](../User/README.md) |
| `application.resultingCourseResultId` | [CourseResultModel](../CourseResult/README.md) |
| `application.affectedDocumentIds[]` | [IssuedDocumentModel](../IssuedDocument/README.md) |
| `application.appliedBy` | [UserModel](../User/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Ids without a `ref`** (`populate` does not work on these; the field tables say what each one identifies): `proposedGrade.gradeBandId`, `proposedGrade.specialGradeId`.

**Pointed to by**

| Model | Field |
| --- | --- |
| [CourseResultModel](../CourseResult/README.md) | `gradeChangeRequestId` |
| [GradeChangeRequestModel](../GradeChangeRequest/README.md) | `previousRequestId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- A student may appeal only their own grade, and only before `filingDeadlineAt`.
- Copy `studentCourseRegistrationId`, `studentId`, `courseOfferingId` and `academicTermId` from the CourseResult, never from the request body.
- An instructor may not approve their own correction.
- After applying: recalculate standing for that term and all later ones, and replace the documents in `affectedDocumentIds`.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 09 grade submission and appeals](../designs/BATCH_09_GRADE_SUBMISSION_AND_APPEALS.md)
