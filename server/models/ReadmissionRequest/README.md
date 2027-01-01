# ReadmissionRequestModel

A student's request to come back to a program after a suspension or a withdrawal. It names the term of return and the failed courses the student comes back for.

The suspension itself is in [StudentAcademicStanding](../StudentAcademicStanding/README.md) when it is for grades, or in a [DisciplinaryCase](../DisciplinaryCase/README.md) when it is for misconduct. It says only how many terms the student must stay out. The rules for coming back are the organization's: `readmissionRules` in the [academic policy](../AcademicPolicyVersion/README.md).

## Who uses it and when

- **The student**, or staff for them, asks once the return term is in the system.
- **The registrar or academic commission** approves or rejects it.
- **Term registration** reads the approved one before it lets the student register.

## Example

```js
{ requestNumber: "RA-2027-0012", studentId: abebeStudent, enrollmentId: abebeBsc, basis: "suspension",
  standingId: standingS2_2026, returnTermId: s2_2027,
  coursesToRepeat: [ { courseId: math201, courseResultId: failedMath201, offered: "yes" } ],
  courseCheck: { outcome: "all_offered" }, exception: "no", status: "approved", open: "no" }
```
Abebe failed in Semester 2 of 2026 and had to stay out for one term. He sits out Semester 1 and returns in Semester 2, when MATH201 is given again.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `requestNumber` | text |  |  | Number people use. Given by the system. Its look is set in [RecordNumberFormatModel](../RecordNumberFormat/README.md). |
| `studentId` | id of [StudentModel](../Student/README.md) | yes |  | The student. |
| `enrollmentId` | id of [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) | yes |  | The program the student returns to. |
| `basis` | `suspension` \| `disciplinary` \| `withdrawal` | yes |  | Why the student was away: grades, misconduct or by choice. |
| `standingId` | id of [StudentAcademicStandingModel](../StudentAcademicStanding/README.md) | for `suspension` |  | The standing that suspended the student. |
| `disciplinaryCaseId` | id of [DisciplinaryCaseModel](../DisciplinaryCase/README.md) | for `disciplinary` |  | The case that suspended the student. |
| `returnTermId` | id of [AcademicTermModel](../AcademicTerm/README.md) | yes |  | First term the student may register again. |
| `coursesToRepeat[]` | list of objects, see below |  |  | Failed or unfinished courses the student comes back for. |
| `courseCheck` | object, see below |  |  | Are those courses given in the return term? |
| `reason` | Amharic + English text |  |  | What the student says. |
| `attachmentEvidence[]` | list of: text |  |  | Paths of private evidence files. |
| `exception` | `yes` \| `no` |  | `no` | `yes` = outside the organization's rules. Set by the system. |
| `brokenRules[]` | list of: `returns_too_early` \| `cgpa_too_low` \| `too_many_readmissions` |  |  | Which rules an exception does not follow. Set by the system. |
| `workflowDefinitionId` | id of [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |  |  | Approval route used. |
| `workflowInstanceId` | id of [WorkflowInstanceModel](../WorkflowInstance/README.md) |  |  | The running approval. |
| `decision` | object, see below |  |  | The answer. |
| `status` | `submitted` \| `under_review` \| `approved` \| `rejected` \| `cancelled` |  | `submitted` | See Lifecycle. |
| `open` | `yes` \| `no` |  | `yes` | `yes` while it waits for a decision. |
| `requestedBy` | id of [UserModel](../User/README.md) |  |  | Who entered it. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `coursesToRepeat[]`

Failed or unfinished courses the student comes back for.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `courseId` | id of [CourseModel](../Course/README.md) | yes |  | The course. |
| `courseResultId` | id of [CourseResultModel](../CourseResult/README.md) |  |  | The failed attempt. Empty for a course left unfinished. |
| `offered` | `yes` \| `no` |  |  | Is it given in the return term? Set by the check. |

### `courseCheck`

Are those courses given in the return term? Set by the system.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `outcome` | `not_checked` \| `not_planned` \| `all_offered` \| `some_offered` \| `none_offered` |  | `not_checked` | `not_planned` = the term has no offerings yet, so nobody can know. |
| `checkedAt` | date |  |  | When it was checked. |

### `decision`

The answer.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `decidedAt` | date |  |  | When. |
| `decidedBy` | id of [UserModel](../User/README.md) |  |  | Who. |
| `note` | Amharic + English text |  |  | Explanation for the student. |

## Lifecycle

`submitted` → `under_review` → `approved` or `rejected`. `cancelled` when it is withdrawn, or when an approved student does not come back after all. A rejected student sends a new request.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `requestNumber` | **Unique**, only when `requestNumber` is set | Each request number exists once. |
| `tenantId`, `enrollmentId` | **Unique**, only when `open` is `yes` | One open request at a time. |
| `tenantId`, `standingId` | **Unique**, only when `status` is `approved` and `standingId` is set | One return for each suspension. |
| `tenantId`, `disciplinaryCaseId`, `enrollmentId` | **Unique**, only when `status` is `approved` and `disciplinaryCaseId` is set | A case can suspend several programs; each is reopened once. |
| `tenantId`, `enrollmentId`, `status` | Lookup | May this student register, and how often did they return before? |
| `tenantId`, `returnTermId`, `status` | Lookup | Everyone who returns in a term. |
| `tenantId`, `workflowInstanceId` | **Unique**, only when `workflowInstanceId` is set | One approval belongs to one request. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `studentId` | [StudentModel](../Student/README.md) |
| `enrollmentId` | [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |
| `standingId` | [StudentAcademicStandingModel](../StudentAcademicStanding/README.md) |
| `disciplinaryCaseId` | [DisciplinaryCaseModel](../DisciplinaryCase/README.md) |
| `returnTermId` | [AcademicTermModel](../AcademicTerm/README.md) |
| `coursesToRepeat[].courseId` | [CourseModel](../Course/README.md) |
| `coursesToRepeat[].courseResultId` | [CourseResultModel](../CourseResult/README.md) |
| `workflowDefinitionId` | [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |
| `workflowInstanceId` | [WorkflowInstanceModel](../WorkflowInstance/README.md) |
| `decision.decidedBy` | [UserModel](../User/README.md) |
| `requestedBy` | [UserModel](../User/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

No other model points to this one.

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- For `suspension`, the standing is `confirmed`, `current`, says `suspended` and belongs to the same enrollment.
- For `disciplinary`, the case belongs to the student, its `decision` says `suspended`, and no appeal is waiting. When it also ordered community service, show the office whether the work is `completed` before it decides.
- Refuse a student with an `expelled` decision in force, or an enrollment whose current standing is `dismissed`, whatever the `basis`. Both have the enrollment status `withdrawn`, so a `withdrawal` request must check for them.
- For `suspension`, the number of regular terms between the failed term and the return term is at least `decision.minimumTermsOut`. Fewer means `returns_too_early`.
- For `disciplinary`, count from `decision.termId` and `decision.termCounts` in the case. Returning earlier is refused and cannot be an exception; only the committee can shorten its own decision.
- For `suspension`, the other `readmissionRules` of the student's own policy version. `maximumReadmissions` counts only returns with this basis. A request that breaks one is refused, or is an exception when the policy allows exceptions.
- Look for a CourseOffering of each course in the return term. With `none_offered`, warn the office and suggest the next term with the same `regularTermNumber` as the failed one. An approval then needs a `decision.note`.
- For `suspension` and `disciplinary`, approving also releases the hold of the standing or the case.
- Approving also sets StudentProgramEnrollment to `active`, in the same transaction. A second suspension that is not answered yet keeps the enrollment `suspended`. Cancelling an approved request sets everything back.
- After a long absence, confirm which curriculum the student continues with.
- Registration refuses every term before `returnTermId`.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 10 standing credits and graduation](../designs/BATCH_10_STANDING_CREDITS_AND_GRADUATION.md)
