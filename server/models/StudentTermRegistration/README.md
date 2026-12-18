# StudentTermRegistrationModel

**Purpose:** One program enrollment registering for one term, with credit limits, class group and the registration slip.

## Example

Abebe registers for T1 in class group Mech Y2 A, normal load, 18 credits. When finalized, his slip is an IssuedDocument in `currentSlipDocumentId`.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `enrollmentId` | StudentProgramEnrollmentModel |
| `studentId` | StudentModel |
| `academicTermId` | AcademicTermModel |
| `campaignId` | RegistrationCampaignModel |
| `registrationExceptionRequestId` | RegistrationExceptionRequestModel |
| `placementId` | StudentProgramPlacementModel |
| `curriculumVersionId` | CurriculumVersionModel |
| `academicPolicyVersionId` | AcademicPolicyVersionModel |
| `classGroupId` | StudentClassGroupModel |
| `creditLimit.exceptionWorkflowInstanceId` | WorkflowInstanceModel |
| `formSubmissionId` | FormSubmissionModel |
| `workflowDefinitionId` | WorkflowDefinitionModel |
| `workflowInstanceId` | WorkflowInstanceModel |
| `currentSlipDocumentId` | IssuedDocumentModel |
| `finalization.finalizedBy` | UserModel |
| `previousRegistrationId` | StudentTermRegistrationModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `importBatchId` (The import that created the record (only for imported records).); `createdBy` (The user who created the record.)

### Embedded ids (no `ref`)

These ObjectId fields have no `ref`, so Mongoose `populate` does not work on them. Most hold the `_id` of an item inside another document's array (load that document and find the item by id). `CONFUSING_FIELDS.md` explains each one.

- `campaignWindowId`

### Pointed to by

| Model | Field |
| --- | --- |
| IssuedDocumentModel | `termRegistrationId` |
| StudentTermRegistrationModel | `previousRegistrationId` |
| CourseSelectionRequestModel | `termRegistrationId` |
| StudentCourseRegistrationModel | `creditApplications[].termRegistrationId` |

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

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
