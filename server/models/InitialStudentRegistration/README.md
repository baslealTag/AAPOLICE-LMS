# InitialStudentRegistrationModel

An admitted applicant's first registration: identity check, required steps and approval. When it is completed, it creates the Student, student number, enrollment and first placement.

## Who uses it and when

- **The admitted applicant** starts it after accepting the offer.
- **Registrar staff** check identity and tick off steps.
- **The finalization service** creates the student records.

## Example

```js
{ admissionApplicationId: hanaApplication, personId: hana,
  placement: { programId: electrical, cohortId: intake2027, curriculumVersionId: eeV3, academicPolicyVersionId: ugV2 },
  identityVerification: { status: "verified", method: "fayda" },
  steps: [ { code: "document_check", name: { en: "Original documents", am: "ዋና ሰነዶች" }, status: "completed" } ],
  result: { studentId: hanaStudent, enrollmentId: hanaBsc, reusedStudent: "no" }, status: "completed" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `admissionApplicationId` | id of [AdmissionApplicationModel](../AdmissionApplication/README.md) |  |  | The accepted application. |
| `campaignId` | id of [RegistrationCampaignModel](../RegistrationCampaign/README.md) |  |  | The same campaign as the application. |
| `campaignWindowId` | id (no `ref`) |  |  | The `initial_registration` window, an item in the campaign's `windows[]`. |
| `registrationExceptionRequestId` | id of [RegistrationExceptionRequestModel](../RegistrationExceptionRequest/README.md) |  |  | Approved exception, when registering late. |
| `personId` | id of [PersonModel](../Person/README.md) |  |  | The person. |
| `userId` | id of [UserModel](../User/README.md) |  |  | Their account. |
| `placement` | object, see below |  |  | Where the student will study. |
| `identityVerification` | object, see below |  |  | Proof that the person is who they say. |
| `steps[]` | list of objects, see below |  |  | Practical things to complete, such as document check or photo. |
| `formSubmissionId` | id of [FormSubmissionModel](../FormSubmission/README.md) |  |  | Answers to the window's extra form. |
| `reviewAssignment` | object, see below |  |  | Whether the request has been given to a reviewing team yet. |
| `workflowDefinitionId` | id of [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |  |  | Approval route used. |
| `workflowInstanceId` | id of [WorkflowInstanceModel](../WorkflowInstance/README.md) |  |  | The running approval. |
| `result` | object, see below |  |  | Records created at the end. |
| `finalization` | object, see below |  |  | Technical record of creating those results, so a retry never makes duplicates. |
| `status` | `draft` \| `submitted` \| `under_review` \| `approved` \| `finalizing` \| `completed` \| `rejected` \| `cancelled` |  | `draft` | See Lifecycle. |
| `current` | `yes` \| `no` |  | `yes` | `yes` for the live attempt, `no` for a replaced one. |
| `previousRegistrationId` | id of [InitialStudentRegistrationModel](../InitialStudentRegistration/README.md) |  |  | The earlier attempt. |
| `submittedAt` | date |  |  | When it was submitted. |
| `completedAt` | date |  |  | When the student records were created. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `placement`

Where the student will study. It is copied into the new enrollment and placement.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `programId` | id of [ProgramModel](../Program/README.md) |  |  | Program, from the admitted choice. |
| `academicLevelId` | id of [AcademicLevelModel](../AcademicLevel/README.md) |  |  | Level, from the admitted choice. |
| `studyModeId` | id of [StudyModeModel](../StudyMode/README.md) |  |  | Study mode, from the admitted choice. |
| `campusId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Campus, from the admitted choice. |
| `cohortId` | id of [CohortModel](../Cohort/README.md) |  |  | Intake. |
| `curriculumVersionId` | id of [CurriculumVersionModel](../CurriculumVersion/README.md) |  |  | Curriculum, fixed at approval. |
| `academicPolicyVersionId` | id of [AcademicPolicyVersionModel](../AcademicPolicyVersion/README.md) |  |  | Academic rules, fixed at approval. |
| `pathwayVersionId` | id of [ProgramPathwayVersionModel](../ProgramPathwayVersion/README.md) |  |  | Rules for the first program choice, if the program has one. |
| `enrollmentGroupId` | id of [StudentEnrollmentGroupModel](../StudentEnrollmentGroup/README.md) |  |  | Linked arrangement, if any. |

### `identityVerification`

Proof that the person is who they say.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `status` | `pending` \| `verified` \| `failed` |  | `pending` | `pending`, `verified` or `failed`. |
| `method` | `fayda` \| `document` \| `in_person` |  |  | How it was checked. |
| `verifiedAt` | date |  |  | When. |
| `verifiedBy` | id of [UserModel](../User/README.md) |  |  | By whom. |
| `documentPaths[]` | list of: text |  |  | Paths of private scans. |
| `note` | Amharic + English text |  |  | Remark. |

### `steps[]`

Practical things to complete, such as document check or photo. Copied from configuration when the registration starts.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `code` | text (lowercased) |  |  | Short name of the step. |
| `name` | Amharic + English text | yes |  | Name shown to people. |
| `required` | `yes` \| `no` |  | `yes` | Whether it must be done. |
| `status` | `pending` \| `completed` \| `waived` \| `not_applicable` |  | `pending` | `waived` = excused, `not_applicable` = does not concern this student. |
| `completedAt` | date |  |  | When it was done. |
| `completedBy` | id of [UserModel](../User/README.md) |  |  | Who confirmed it. |
| `note` | Amharic + English text |  |  | Remark. |

### `reviewAssignment`

Whether the request has been given to a reviewing team yet.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `state` | `not_required` \| `awaiting_assignment` \| `assigned` |  | `awaiting_assignment` | `not_required`, `awaiting_assignment` or `assigned`. |
| `attempts` | number |  | `0` | How often the system tried. |
| `lastAttemptAt` | date |  |  | Last try. |
| `lastFailureReason` | text |  |  | Why it could not be assigned. |

### `result`

Records created at the end. Empty until `completed`.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `studentId` | id of [StudentModel](../Student/README.md) |  |  | The Student. |
| `studentIdentifierId` | id of [StudentIdentifierModel](../StudentIdentifier/README.md) |  |  | The student number. |
| `enrollmentId` | id of [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |  |  | The enrollment. |
| `placementId` | id of [StudentProgramPlacementModel](../StudentProgramPlacement/README.md) |  |  | The first placement. |
| `tenantMembershipId` | id of [TenantMembershipModel](../TenantMembership/README.md) |  |  | Access to the student portal. |
| `reusedStudent` | `yes` \| `no` |  |  | `yes` when the person was already a student here. |

### `finalization`

Technical record of creating those results, so a retry never makes duplicates.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `idempotencyKey` | text |  |  | Key for this finalization. The same key is used on every retry. |
| `attempts` | number |  | `0` | How often it was tried. |
| `lastAttemptAt` | date |  |  | Last try. |
| `lastError` | text |  |  | Last error. |
| `finalizedAt` | date |  |  | When it succeeded. |
| `finalizedBy` | id of [UserModel](../User/README.md) |  |  | Who or what ran it. |

## Lifecycle

| Status | Meaning |
| --- | --- |
| `draft` | Being filled in |
| `submitted` | Sent |
| `under_review` | With staff |
| `approved` | Accepted; records not created yet |
| `finalizing` | Records are being created |
| `completed` | The person is now a student |
| `rejected` | Refused |
| `cancelled` | Called off |

If creation fails, everything is rolled back and it is tried again with the same key.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `admissionApplicationId` | **Unique**, only when `current` is `yes` and `admissionApplicationId` is set | One live registration per application. |
| `tenantId`, `finalization.idempotencyKey` | **Unique**, only when `finalization.idempotencyKey` is set | The same finalization cannot run twice. |
| `tenantId`, `result.enrollmentId` | **Unique**, only when `result.enrollmentId` is set | One enrollment comes from one registration. |
| `tenantId`, `campaignId`, `campaignWindowId`, `status` | Lookup | Work list of a window. |
| `tenantId`, `personId` | Lookup | Makes it fast to find records by `personId`. |
| `tenantId`, `placement.programId`, `status` | Lookup | Registrations per program. |
| `tenantId`, `reviewAssignment.state`, `status` | Lookup | Registrations still waiting for a team. |
| `tenantId`, `workflowInstanceId` | **Unique**, only when `workflowInstanceId` is set | One approval belongs to one registration. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `admissionApplicationId` | [AdmissionApplicationModel](../AdmissionApplication/README.md) |
| `campaignId` | [RegistrationCampaignModel](../RegistrationCampaign/README.md) |
| `registrationExceptionRequestId` | [RegistrationExceptionRequestModel](../RegistrationExceptionRequest/README.md) |
| `personId` | [PersonModel](../Person/README.md) |
| `userId` | [UserModel](../User/README.md) |
| `placement.programId` | [ProgramModel](../Program/README.md) |
| `placement.academicLevelId` | [AcademicLevelModel](../AcademicLevel/README.md) |
| `placement.studyModeId` | [StudyModeModel](../StudyMode/README.md) |
| `placement.campusId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `placement.cohortId` | [CohortModel](../Cohort/README.md) |
| `placement.curriculumVersionId` | [CurriculumVersionModel](../CurriculumVersion/README.md) |
| `placement.academicPolicyVersionId` | [AcademicPolicyVersionModel](../AcademicPolicyVersion/README.md) |
| `placement.pathwayVersionId` | [ProgramPathwayVersionModel](../ProgramPathwayVersion/README.md) |
| `placement.enrollmentGroupId` | [StudentEnrollmentGroupModel](../StudentEnrollmentGroup/README.md) |
| `identityVerification.verifiedBy` | [UserModel](../User/README.md) |
| `steps[].completedBy` | [UserModel](../User/README.md) |
| `formSubmissionId` | [FormSubmissionModel](../FormSubmission/README.md) |
| `workflowDefinitionId` | [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |
| `workflowInstanceId` | [WorkflowInstanceModel](../WorkflowInstance/README.md) |
| `result.studentId` | [StudentModel](../Student/README.md) |
| `result.studentIdentifierId` | [StudentIdentifierModel](../StudentIdentifier/README.md) |
| `result.enrollmentId` | [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |
| `result.placementId` | [StudentProgramPlacementModel](../StudentProgramPlacement/README.md) |
| `result.tenantMembershipId` | [TenantMembershipModel](../TenantMembership/README.md) |
| `finalization.finalizedBy` | [UserModel](../User/README.md) |
| `previousRegistrationId` | [InitialStudentRegistrationModel](../InitialStudentRegistration/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Ids without a `ref`** (`populate` does not work on these; the field tables say what each one identifies): `campaignWindowId`.

**Pointed to by**

| Model | Field |
| --- | --- |
| [InitialStudentRegistrationModel](../InitialStudentRegistration/README.md) | `previousRegistrationId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- The application must be admitted **and** accepted.
- Do not finalize until identity is `verified` and every required step is `completed`, `waived` or `not_applicable`.
- Create all result records in one transaction.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 04 admission and initial registration](../designs/BATCH_04_ADMISSION_AND_INITIAL_REGISTRATION.md)
