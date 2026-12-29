# StudentTermRegistrationModel

One student's registration for one term in one program: their class, their credit limit, the approval, and the registration slip. The courses themselves are in StudentCourseRegistration.

## Who uses it and when

- **The student** registers during a `term_registration` window.
- **Advisor or registrar** approve it, when approval is required.
- **The finalization service** enrolls the student in the courses and issues the slip.

## Example

```js
{ enrollmentId: abebeBsc, studentId: abebeStudent, academicTermId: s1_2026, classGroupId: mechY2A,
  curriculumVersionId: mech2026, academicPolicyVersionId: ugV3,
  creditLimit: { minimumCredits: 12, maximumCredits: 21, exceptionType: "none", effectiveMaximumCredits: 21 },
  registeredCredits: 18, status: "registered", current: "yes" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `enrollmentId` | id of [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |  |  | The program enrollment registering. |
| `studentId` | id of [StudentModel](../Student/README.md) |  |  | The student, copied for searching. |
| `academicTermId` | id of [AcademicTermModel](../AcademicTerm/README.md) |  |  | The term. |
| `campaignId` | id of [RegistrationCampaignModel](../RegistrationCampaign/README.md) |  |  | Registration campaign used. |
| `campaignWindowId` | id (no `ref`) |  |  | The window, an item in the campaign's `windows[]`. |
| `registrationExceptionRequestId` | id of [RegistrationExceptionRequestModel](../RegistrationExceptionRequest/README.md) |  |  | Approved exception, when registering late. |
| `placementId` | id of [StudentProgramPlacementModel](../StudentProgramPlacement/README.md) |  |  | The student's stage at that time. |
| `curriculumVersionId` | id of [CurriculumVersionModel](../CurriculumVersion/README.md) |  |  | Curriculum for this term, copied from the placement. |
| `academicPolicyVersionId` | id of [AcademicPolicyVersionModel](../AcademicPolicyVersion/README.md) |  |  | Academic rules for this term, copied from the placement. |
| `classGroupId` | id of [StudentClassGroupModel](../StudentClassGroup/README.md) |  |  | The class the student belongs to this term. |
| `creditLimit` | object, see below |  |  | The credit limits for this student and term, copied from the policy so later changes do not matter. |
| `formSubmissionId` | id of [FormSubmissionModel](../FormSubmission/README.md) |  |  | Answers to the window's extra form. |
| `reviewAssignment` | object, see below |  |  | Whether the request has been given to a reviewing team yet. |
| `workflowDefinitionId` | id of [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |  |  | Approval route used, if any. |
| `workflowInstanceId` | id of [WorkflowInstanceModel](../WorkflowInstance/README.md) |  |  | The running approval. |
| `financialCheck` | object, see below |  |  | Last answer of the financial check. It is checked again when confirming. |
| `registeredCredits` | number |  | `0` | Total credits of the student's courses in this program. Calculated by the system. |
| `currentSlipDocumentId` | id of [IssuedDocumentModel](../IssuedDocument/README.md) |  |  | The latest registration slip. |
| `finalization` | object, see below |  |  | Technical record of enrolling the student, so a retry never enrolls twice. |
| `status` | `draft` \| `submitted` \| `under_review` \| `approved` \| `finalizing` \| `registered` \| `rejected` \| `cancelled` \| `withdrawn` |  | `draft` | See Lifecycle. |
| `current` | `yes` \| `no` |  | `yes` | `yes` for the live attempt, `no` for a replaced one. |
| `previousRegistrationId` | id of [StudentTermRegistrationModel](../StudentTermRegistration/README.md) |  |  | The earlier attempt. |
| `submittedAt` | date |  |  | When it was submitted. |
| `registeredAt` | date |  |  | When the student was enrolled in the courses. |
| `withdrawnAt` | date |  |  | When the student withdrew from the term. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `creditLimit`

The credit limits for this student and term, copied from the policy so later changes do not matter. See the section below.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `minimumCredits` | number |  |  | Lowest normal load. |
| `maximumCredits` | number |  |  | Highest normal load. |
| `approvedMaximumCredits` | number |  |  | Higher limit, if an overload was approved. |
| `exceptionType` | `none` \| `underload` \| `overload` |  | `none` | Exception approved this term. |
| `exceptionWorkflowInstanceId` | id of [WorkflowInstanceModel](../WorkflowInstance/README.md) |  |  | The approval of that exception. |
| `effectiveMaximumCredits` | number |  |  | The limit really used. Set by the system. |

### `reviewAssignment`

Whether the request has been given to a reviewing team yet.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `state` | `not_required` \| `awaiting_assignment` \| `assigned` |  | `not_required` | `not_required` (default here), `awaiting_assignment` or `assigned`. |
| `attempts` | number |  | `0` | How often the system tried. |
| `lastAttemptAt` | date |  |  | Last try. |
| `lastFailureReason` | text |  |  | Why it could not be assigned. |

### `finalization`

Technical record of enrolling the student, so a retry never enrolls twice.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `idempotencyKey` | text |  |  | Key for this finalization. The same key is used on every retry. |
| `attempts` | number |  | `0` | How often it was tried. |
| `lastAttemptAt` | date |  |  | Last try. |
| `lastError` | text |  |  | Last error. |
| `finalizedAt` | date |  |  | When it succeeded. |
| `finalizedBy` | id of [UserModel](../User/README.md) |  |  | Who or what ran it. |

### `financialCheck`

Last answer of the financial check. It is checked again when confirming.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `checkedAt` | date |  |  | When. |
| `outcome` | `not_checked` \| `eligible` \| `blocked` \| `waived` |  | `not_checked` | The answer. |
| `financialPolicyVersionId` | id of [FinancialPolicyVersionModel](../FinancialPolicyVersion/README.md) |  |  | Exact policy version used. |
| `priorBalance` | exact decimal |  |  | Unpaid balance of earlier terms. |
| `currentTermDue` | exact decimal |  |  | Still to pay of this term before it can be confirmed. |
| `reasons[]` | list of: text |  |  | Codes such as `prior_balance`. |
| `waivedBy` | id of [UserModel](../User/README.md) |  |  | Who let the student through. |
| `waiverReason` | text |  |  | Why. |

## Lifecycle

| Status | Meaning |
| --- | --- |
| `draft` | Being filled in |
| `submitted` | Sent |
| `under_review` | Waiting for approval |
| `approved` | Accepted; not enrolled in courses yet |
| `finalizing` | Courses are being enrolled |
| `registered` | Done; the slip can be issued |
| `rejected` | Refused |
| `cancelled` | Called off before registering |
| `withdrawn` | Left the term after registering |

## Credit limit and add/drop logic

`creditLimit` is a snapshot of the credit rules for this student and term. It is copied from the pinned AcademicPolicyVersion (`creditLoadRules`) when the term registration is created, so a later policy change never affects a term already in progress. Every add/drop is checked against it.

### Fields (example policy: min 12, max 21, max with approval 24)

| Field | Meaning | Example |
| --- | --- | --- |
| `minimumCredits` | Lowest normal load | 12 |
| `maximumCredits` | Highest normal load | 21 |
| `exceptionType` | Exception approved this term: `none`, `underload` or `overload` | `none` |
| `approvedMaximumCredits` | Higher limit allowed by an approved overload | 24 |
| `exceptionWorkflowInstanceId` | The approval that granted the exception | |
| `effectiveMaximumCredits` | The limit actually used: `maximumCredits`, or `approvedMaximumCredits` after an overload. System-set. | 21, then 24 |

### How an add/drop is checked

A CourseSelectionRequest (`requestType`: `custom`, `add` or `drop`) builds `resultingLoad` (current courses + additions − removals) and checks `resultingCredits`, not just the added credits. Example: the student has 18 credits.

| Request | Total after | Result |
| --- | --- | --- |
| Add 3 | 21, within 12–21 | Credit check passes. If the policy's `advisorReviewForAddDrop` is `yes`, the advisor approves or rejects; if `no`, it is approved automatically. |
| Add 6 | 24, above 21 but not above 24 | Needs overload approval (`overloadWorkflowDefinitionId`). Approved: `exceptionType: overload`, `approvedMaximumCredits` and `effectiveMaximumCredits` become 24. Rejected: the whole request is rejected and the student stays at 18. |
| Add 9 | 27, above 24 | Rejected at once. No approval can exceed `maximumCreditsWithApproval`. |
| Drop 9 | 9, below 12 | Needs underload approval (`underloadWorkflowDefinitionId`). Approved: `exceptionType: underload`. No underload workflow in the policy: rejected. |
| Swap a 3-credit course for another | 15, then 18 | Two requests: a `drop` (18 → 15) then an `add` (15 → 18). Each is checked on its own total, so drop first only if 15 is still within the limit; otherwise add first (18 → 21) and then drop. |

### Other reasons a request is rejected or fails

- The add/drop window is closed and there is no approved RegistrationExceptionRequest.
- The offering does not satisfy a requirement in the student's own curriculum.
- A prerequisite in the curriculum has not been passed.
- A corequisite is dropped while the course that needs it is kept (unless `allowPriorPassForCorequisites` is `yes` and the corequisite was already passed).
- The section filled up between approval and applying. Approval only means the approvers said yes; applying re-checks everything. If `enrolledCount` has reached `capacity`, the request becomes `failed`, nothing changes, and the reason is stored in `application.failureReasons`.

### Known gaps

- There is only one `exceptionType`, so nothing stops a second exception in the same term from overwriting the first.
- An approved underload stores no lower minimum; it simply waives the minimum.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `enrollmentId`, `academicTermId` | **Unique**, only when `current` is `yes` | One live registration per program and term. |
| `tenantId`, `academicTermId`, `status` | Lookup | Registrations of a term. |
| `tenantId`, `classGroupId`, `status` | Lookup | Members of a class. |
| `tenantId`, `campaignId`, `campaignWindowId`, `status` | Lookup | Registrations made in a window. |
| `tenantId`, `studentId`, `academicTermId` | Lookup | A student's terms. |
| `tenantId`, `reviewAssignment.state`, `status` | Lookup | Registrations still waiting for a team. |
| `tenantId`, `finalization.idempotencyKey` | **Unique**, only when `finalization.idempotencyKey` is set | The same finalization cannot run twice. |
| `tenantId`, `workflowInstanceId` | **Unique**, only when `workflowInstanceId` is set | One approval belongs to one registration. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `enrollmentId` | [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |
| `studentId` | [StudentModel](../Student/README.md) |
| `academicTermId` | [AcademicTermModel](../AcademicTerm/README.md) |
| `campaignId` | [RegistrationCampaignModel](../RegistrationCampaign/README.md) |
| `registrationExceptionRequestId` | [RegistrationExceptionRequestModel](../RegistrationExceptionRequest/README.md) |
| `placementId` | [StudentProgramPlacementModel](../StudentProgramPlacement/README.md) |
| `curriculumVersionId` | [CurriculumVersionModel](../CurriculumVersion/README.md) |
| `academicPolicyVersionId` | [AcademicPolicyVersionModel](../AcademicPolicyVersion/README.md) |
| `classGroupId` | [StudentClassGroupModel](../StudentClassGroup/README.md) |
| `creditLimit.exceptionWorkflowInstanceId` | [WorkflowInstanceModel](../WorkflowInstance/README.md) |
| `formSubmissionId` | [FormSubmissionModel](../FormSubmission/README.md) |
| `workflowDefinitionId` | [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |
| `workflowInstanceId` | [WorkflowInstanceModel](../WorkflowInstance/README.md) |
| `currentSlipDocumentId` | [IssuedDocumentModel](../IssuedDocument/README.md) |
| `finalization.finalizedBy` | [UserModel](../User/README.md) |
| `previousRegistrationId` | [StudentTermRegistrationModel](../StudentTermRegistration/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |
| `financialCheck.financialPolicyVersionId` | [FinancialPolicyVersionModel](../FinancialPolicyVersion/README.md) |
| `financialCheck.waivedBy` | [UserModel](../User/README.md) |

**Ids without a `ref`** (`populate` does not work on these; the field tables say what each one identifies): `campaignWindowId`.

**Pointed to by**

| Model | Field |
| --- | --- |
| [IssuedDocumentModel](../IssuedDocument/README.md) | `termRegistrationId` |
| [StudentTermRegistrationModel](../StudentTermRegistration/README.md) | `previousRegistrationId` |
| [CourseSelectionRequestModel](../CourseSelectionRequest/README.md) | `termRegistrationId` |
| [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) | `creditApplications[].termRegistrationId` |
| [StudentAcademicStandingModel](../StudentAcademicStanding/README.md) | `termRegistrationId` |
| [StudentServiceCostModel](../StudentServiceCost/README.md) | `source.subjectId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Check holds, prerequisites, seats and credit limits again when finalizing, not only on submission.
- `studentId` must be the enrollment's student.
- With two programs, a student has two term registrations in the same term.

## See also

- [Batch 14 financial policies and cost sharing](../designs/BATCH_14_FINANCIAL_POLICIES_AND_COST_SHARING.md)
- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 06 term registration and add drop](../designs/BATCH_06_TERM_REGISTRATION_AND_ADD_DROP.md)
