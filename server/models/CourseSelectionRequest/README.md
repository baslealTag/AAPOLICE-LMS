# CourseSelectionRequestModel

A student's request to change their courses in a term: choose a custom load, add courses, or drop courses. It is only a request. The courses change when it is approved **and** applied.

## Who uses it and when

- **The student** sends it during a course selection or add/drop window.
- **The advisor**, then other offices in the route, approve or reject it.
- **The registration service** applies an approved request.

## Example

```js
// Abebe has 18 credits and wants to add PHYS202 (3 credits)
{ termRegistrationId: abebeS1, enrollmentId: abebeBsc, requestType: "add", attemptNumber: 1,
  additions: [ { courseOfferingId: phys202B, curriculumVersionId: mech2026, requirementId: phys202InMech, credits: 3 } ],
  removals: [], resultingLoad: [ /* his 5 current courses and PHYS202 */ ], resultingCredits: 21,
  advisingAssignmentId: hanaAdvisesY2A, status: "applied" }
```
To swap MATH201 for another course he sends two requests: one `drop` and one `add`.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `termRegistrationId` | id of [StudentTermRegistrationModel](../StudentTermRegistration/README.md) |  |  | The term registration being changed. |
| `enrollmentId` | id of [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |  |  | The program enrollment, copied for searching. |
| `academicTermId` | id of [AcademicTermModel](../AcademicTerm/README.md) |  |  | The term, copied for searching. |
| `requestType` | `custom` \| `add` \| `drop` | yes |  | `custom` = the student's own full load, `add` = add courses, `drop` = drop courses. |
| `campaignWindowId` | id (no `ref`) |  |  | The window used, an item in the campaign's `windows[]`. |
| `attemptNumber` | number |  | `1` | 1, 2, 3 … for every request in this term registration. |
| `previousRequestId` | id of [CourseSelectionRequestModel](../CourseSelectionRequest/README.md) |  |  | The rejected request this one corrects. Empty for a new, unrelated request. |
| `additions[]` | list of objects, see below |  |  | Courses to add. |
| `removals[]` | list of objects, see below |  |  | Courses to drop. |
| `resultingLoad[]` | list of objects, see below |  |  | The **complete** list of courses after the change. |
| `resultingCredits` | number |  | `0` | Total credits of `resultingLoad`. Calculated by the system. |
| `creditLimitSnapshot` | object, see below |  |  | The student's limits when the request was sent. |
| `advisingAssignmentId` | id of [StudentAdvisingAssignmentModel](../StudentAdvisingAssignment/README.md) |  |  | The advising assignment used to choose the advisor. |
| `advisorPositionId` | id of [UserPositionModel](../UserPosition/README.md) |  |  | That advisor's appointment. |
| `reason` | Amharic + English text |  |  | The student's explanation. |
| `formSubmissionId` | id of [FormSubmissionModel](../FormSubmission/README.md) |  |  | Answers to the window's extra form. |
| `workflowDefinitionId` | id of [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |  |  | Approval route used. |
| `workflowInstanceId` | id of [WorkflowInstanceModel](../WorkflowInstance/README.md) |  |  | The running approval. |
| `status` | `draft` \| `submitted` \| `under_review` \| `approved` \| `rejected` \| `withdrawn` \| `applied` \| `failed` |  | `draft` | See Lifecycle. |
| `submittedAt` | date |  |  | When it was sent. |
| `application` | object, see below |  |  | What happened when the approved change was carried out. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `additions[]`

Courses to add. Used by `custom` and `add`.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `courseOfferingId` | id of [CourseOfferingModel](../CourseOffering/README.md) |  |  | The section wanted. |
| `studentCourseRegistrationId` | id of [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) |  |  | Empty here, because the student is not registered yet. |
| `curriculumVersionId` | id of [CurriculumVersionModel](../CurriculumVersion/README.md) |  |  | The student's curriculum. |
| `requirementId` | id (no `ref`) |  |  | Item in that curriculum's `requirements[]` the course counts for. |
| `credits` | number |  |  | Credits, taken from that requirement. |

### `removals[]`

Courses to drop. Used by `drop`.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `courseOfferingId` | id of [CourseOfferingModel](../CourseOffering/README.md) |  |  | The section. |
| `studentCourseRegistrationId` | id of [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) |  |  | The registration to end. |
| `curriculumVersionId` | id of [CurriculumVersionModel](../CurriculumVersion/README.md) |  |  | The student's curriculum. |
| `requirementId` | id (no `ref`) |  |  | Item in that curriculum's `requirements[]`. |
| `credits` | number |  |  | Credits, taken from that requirement. |

### `resultingLoad[]`

The **complete** list of courses after the change. Credit limits are checked on this.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `courseOfferingId` | id of [CourseOfferingModel](../CourseOffering/README.md) |  |  | The section. |
| `studentCourseRegistrationId` | id of [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) |  |  | Filled for courses the student already has. |
| `curriculumVersionId` | id of [CurriculumVersionModel](../CurriculumVersion/README.md) |  |  | The student's curriculum. |
| `requirementId` | id (no `ref`) |  |  | Item in that curriculum's `requirements[]`. |
| `credits` | number |  |  | Credits, taken from that requirement. |

### `creditLimitSnapshot`

The student's limits when the request was sent.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `minimumCredits` | number |  |  | Lowest allowed. |
| `effectiveMaximumCredits` | number |  |  | Highest allowed. |

### `application`

What happened when the approved change was carried out. It has nothing to do with admission.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `idempotencyKey` | text |  |  | Key that stops the change from being applied twice. |
| `appliedAt` | date |  |  | When it was applied. |
| `appliedBy` | id of [UserModel](../User/README.md) |  |  | Who or what applied it. |
| `failureReasons[]` | list of: text |  |  | Why it could not be applied. |

## Lifecycle

| Status | Meaning |
| --- | --- |
| `draft` | Being prepared |
| `submitted` | Sent |
| `under_review` | Waiting for advisor or office |
| `approved` | Everyone agreed; courses **not** changed yet |
| `applied` | Courses changed |
| `failed` | Approved, but a last check failed, for example the section is full. Nothing changed. |
| `rejected` | Refused |
| `withdrawn` | Taken back by the student |

A rejected or failed request is never reopened. The student sends a new one.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `termRegistrationId`, `attemptNumber` | **Unique** | Request numbers do not repeat inside a term registration. |
| `tenantId`, `advisingAssignmentId`, `status` | Lookup | Requests waiting for an advisor. |
| `tenantId`, `enrollmentId`, `academicTermId`, `status` | Lookup | A student's requests in a term. |
| `tenantId`, `workflowInstanceId` | **Unique**, only when `workflowInstanceId` is set | One approval belongs to one request. |
| `tenantId`, `application.idempotencyKey` | **Unique**, only when `application.idempotencyKey` is set | The same change cannot be applied twice. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `termRegistrationId` | [StudentTermRegistrationModel](../StudentTermRegistration/README.md) |
| `enrollmentId` | [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |
| `academicTermId` | [AcademicTermModel](../AcademicTerm/README.md) |
| `previousRequestId` | [CourseSelectionRequestModel](../CourseSelectionRequest/README.md) |
| `additions[].courseOfferingId` | [CourseOfferingModel](../CourseOffering/README.md) |
| `additions[].studentCourseRegistrationId` | [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) |
| `additions[].curriculumVersionId` | [CurriculumVersionModel](../CurriculumVersion/README.md) |
| `removals[].courseOfferingId` | [CourseOfferingModel](../CourseOffering/README.md) |
| `removals[].studentCourseRegistrationId` | [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) |
| `removals[].curriculumVersionId` | [CurriculumVersionModel](../CurriculumVersion/README.md) |
| `resultingLoad[].courseOfferingId` | [CourseOfferingModel](../CourseOffering/README.md) |
| `resultingLoad[].studentCourseRegistrationId` | [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) |
| `resultingLoad[].curriculumVersionId` | [CurriculumVersionModel](../CurriculumVersion/README.md) |
| `advisingAssignmentId` | [StudentAdvisingAssignmentModel](../StudentAdvisingAssignment/README.md) |
| `advisorPositionId` | [UserPositionModel](../UserPosition/README.md) |
| `formSubmissionId` | [FormSubmissionModel](../FormSubmission/README.md) |
| `workflowDefinitionId` | [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |
| `workflowInstanceId` | [WorkflowInstanceModel](../WorkflowInstance/README.md) |
| `application.appliedBy` | [UserModel](../User/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Ids without a `ref`** (`populate` does not work on these; the field tables say what each one identifies): `campaignWindowId`, `additions[].requirementId`, `removals[].requirementId`, `resultingLoad[].requirementId`.

**Pointed to by**

| Model | Field |
| --- | --- |
| [CourseSelectionRequestModel](../CourseSelectionRequest/README.md) | `previousRequestId` |
| [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) | `sourceRequestId` |
| [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) | `droppedByRequestId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- `custom` and `add` fill only `additions`; `drop` fills only `removals`.
- Check limits on `resultingCredits`, never only on the added credits.
- Before applying, check seats, prerequisites, corequisites, timetable clashes and limits again.
- Apply all changes in one transaction.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 06 term registration and add drop](../designs/BATCH_06_TERM_REGISTRATION_AND_ADD_DROP.md)
