# GraduationApplicationModel

A student's application to graduate: the automatic check of requirements, the sign-off of each office, the approval, and the award of the degree.

## Who uses it and when

- **The student** applies in the last term.
- **Library, finance, housing and others** clear the student.
- **The senate or registrar** approves and confers.

## Example

```js
{ applicationNumber: "GR-2027-0102", enrollmentId: hanaBsc, awardProgramId: mechanical, academicLevelId: bachelor,
  audit: { outcome: "eligible", requiredCredits: 180, earnedCredits: 180, requiredCgpa: 2.0, cgpa: 3.45 },
  clearances: [ { clearanceType: "library", status: "cleared" }, { clearanceType: "finance", status: "cleared" } ],
  conferral: { conferredAt: "2027-07-10", finalCgpa: 3.45, distinction: { en: "Distinction", am: "በማዕረግ" } },
  status: "conferred", current: "yes" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `applicationNumber` | text |  |  | Number people use. Given by the system. Its look is set in [RecordNumberFormatModel](../RecordNumberFormat/README.md). |
| `studentId` | id of [StudentModel](../Student/README.md) |  |  | The student. |
| `enrollmentId` | id of [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |  |  | The enrollment that ends with this award. |
| `placementId` | id of [StudentProgramPlacementModel](../StudentProgramPlacement/README.md) |  |  | The student's last placement. |
| `awardProgramId` | id of [ProgramModel](../Program/README.md) |  |  | Program that gives the degree. Its `isAwardDestination` must be `yes`. |
| `academicLevelId` | id of [AcademicLevelModel](../AcademicLevel/README.md) |  |  | Level of the award. |
| `curriculumVersionId` | id of [CurriculumVersionModel](../CurriculumVersion/README.md) |  |  | Curriculum checked. |
| `academicPolicyVersionId` | id of [AcademicPolicyVersionModel](../AcademicPolicyVersion/README.md) |  |  | Rules checked. |
| `graduationTermId` | id of [AcademicTermModel](../AcademicTerm/README.md) |  |  | Term of graduation. |
| `certificateName` | Amharic + English text |  |  | Name to print, confirmed by the student. |
| `audit` | object, see below |  |  | The system's check of curriculum and rules. |
| `clearances[]` | list of objects, see below |  |  | Sign-off from each office. |
| `workflowDefinitionId` | id of [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |  |  | Approval route used. |
| `workflowInstanceId` | id of [WorkflowInstanceModel](../WorkflowInstance/README.md) |  |  | The running approval. |
| `decision` | object, see below |  |  | The final approval or rejection, after the clearances. |
| `conferral` | object, see below |  |  | The official award of the degree, a separate step after approval. |
| `status` | `draft` \| `submitted` \| `under_review` \| `approved` \| `rejected` \| `withdrawn` \| `conferred` |  | `draft` | See Lifecycle. |
| `current` | `yes` \| `no` |  | `yes` | `no` once rejected, withdrawn or replaced. |
| `previousApplicationId` | id of [GraduationApplicationModel](../GraduationApplication/README.md) |  |  | The earlier application it follows. |
| `submittedAt` | date |  |  | When it was sent. |
| `withdrawnAt` | date |  |  | When it was taken back. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `audit`

The system's check of curriculum and rules. Repeated until approval.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `evaluatedAt` | date |  |  | Last check. |
| `outcome` | `not_evaluated` \| `eligible` \| `not_eligible` |  | `not_evaluated` | Result. |
| `requiredCredits` | number |  |  | Credits needed. |
| `earnedCredits` | number |  |  | Credits the student has. |
| `requiredCgpa` | number |  |  | CGPA needed. |
| `cgpa` | number |  |  | CGPA the student has. |
| `requiredMajorCgpa` | number |  |  | Major CGPA needed. |
| `majorCgpa` | number |  |  | Major CGPA the student has. |
| `requirements[]` | list of objects, see below |  |  | Result for each curriculum requirement. |

### `audit.requirements[]`

Result for each curriculum requirement.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `requirementId` | id (no `ref`) |  |  | Item in the curriculum's `requirements[]`. |
| `outcome` | `passed` \| `recognized` \| `in_progress` \| `missing` |  |  | Result for it. |
| `courseResultId` | id of [CourseResultModel](../CourseResult/README.md) |  |  | Proof when `passed`. |
| `creditRecognitionId` | id of [AcademicCreditRecognitionModel](../AcademicCreditRecognition/README.md) |  |  | Proof when `recognized`. |

### `clearances[]`

Sign-off from each office.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `clearanceType` | `department` \| `library` \| `finance` \| `housing` \| `registrar` \| `other` |  |  | Kind of office. |
| `organizationUnitId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | The office. |
| `status` | `pending` \| `cleared` \| `blocked` |  | `pending` | `pending`, `cleared` or `blocked`. |
| `holdId` | id of [StudentHoldModel](../StudentHold/README.md) |  |  | The hold behind a `blocked` clearance. |
| `clearedAt` | date |  |  | When. |
| `clearedBy` | id of [UserModel](../User/README.md) |  |  | Who. |
| `note` | Amharic + English text |  |  | Remark. |

### `decision`

The final approval or rejection, after the clearances.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `decidedAt` | date |  |  | When. |
| `decidedBy` | id of [UserModel](../User/README.md) |  |  | Who. |
| `note` | Amharic + English text |  |  | Explanation shown to the student. |

### `conferral`

The official award of the degree, a separate step after approval.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `idempotencyKey` | text |  |  | Key that makes a repeat safe. |
| `attempts` | number |  | `0` | Number of tries. |
| `lastAttemptAt` | date |  |  | Last try. |
| `lastError` | text |  |  | What went wrong last time. |
| `conferredAt` | date |  |  | When the degree was awarded. |
| `conferredBy` | id of [UserModel](../User/README.md) |  |  | Who awarded it. |
| `awardTitle` | Amharic + English text |  |  | Title of the degree, copied from the program. |
| `distinction` | Amharic + English text |  |  | Distinction, copied from the policy. |
| `finalCgpa` | number |  |  | Final CGPA. |
| `temporaryCertificateDocumentId` | id of [IssuedDocumentModel](../IssuedDocument/README.md) |  |  | Temporary certificate, given while a debt remains. |
| `certificateDocumentId` | id of [IssuedDocumentModel](../IssuedDocument/README.md) |  |  | The certificate. |

## Lifecycle

| Status | Meaning |
| --- | --- |
| `draft` | Being prepared |
| `submitted` | Sent |
| `under_review` | Checks, clearances and approval running |
| `approved` | May graduate; degree **not** awarded yet |
| `conferred` | Degree awarded; the enrollment becomes `completed` |
| `rejected`, `withdrawn` | Closed; apply again with a new record |

If conferral fails, the status stays `approved` and `conferral.lastError` says why.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `applicationNumber` | **Unique**, only when `applicationNumber` is set | Numbers do not repeat. |
| `tenantId`, `enrollmentId`, `academicLevelId` | **Unique**, only when `current` is `yes` and `enrollmentId` is set | Only one live application per enrollment and award level. |
| `tenantId`, `graduationTermId`, `status` | Lookup | Applications for a graduation. |
| `tenantId`, `awardProgramId`, `status` | Lookup | Applications of a program. |
| `tenantId`, `studentId`, `status` | Lookup | A student's applications. |
| `tenantId`, `clearances.organizationUnitId`, `clearances.status` | Lookup | Students waiting for an office. |
| `tenantId`, `workflowInstanceId` | **Unique**, only when `workflowInstanceId` is set | One approval belongs to one application. |
| `tenantId`, `conferral.idempotencyKey` | **Unique**, only when `conferral.idempotencyKey` is set | A degree is awarded once. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `studentId` | [StudentModel](../Student/README.md) |
| `enrollmentId` | [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |
| `placementId` | [StudentProgramPlacementModel](../StudentProgramPlacement/README.md) |
| `awardProgramId` | [ProgramModel](../Program/README.md) |
| `academicLevelId` | [AcademicLevelModel](../AcademicLevel/README.md) |
| `curriculumVersionId` | [CurriculumVersionModel](../CurriculumVersion/README.md) |
| `academicPolicyVersionId` | [AcademicPolicyVersionModel](../AcademicPolicyVersion/README.md) |
| `graduationTermId` | [AcademicTermModel](../AcademicTerm/README.md) |
| `audit.requirements[].courseResultId` | [CourseResultModel](../CourseResult/README.md) |
| `audit.requirements[].creditRecognitionId` | [AcademicCreditRecognitionModel](../AcademicCreditRecognition/README.md) |
| `clearances[].organizationUnitId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `clearances[].holdId` | [StudentHoldModel](../StudentHold/README.md) |
| `clearances[].clearedBy` | [UserModel](../User/README.md) |
| `workflowDefinitionId` | [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |
| `workflowInstanceId` | [WorkflowInstanceModel](../WorkflowInstance/README.md) |
| `decision.decidedBy` | [UserModel](../User/README.md) |
| `conferral.conferredBy` | [UserModel](../User/README.md) |
| `conferral.certificateDocumentId` | [IssuedDocumentModel](../IssuedDocument/README.md) |
| `previousApplicationId` | [GraduationApplicationModel](../GraduationApplication/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |
| `conferral.temporaryCertificateDocumentId` | [IssuedDocumentModel](../IssuedDocument/README.md) |

**Ids without a `ref`** (`populate` does not work on these; the field tables say what each one identifies): `audit.requirements[].requirementId`.

**Pointed to by**

| Model | Field |
| --- | --- |
| [IssuedDocumentModel](../IssuedDocument/README.md) | `transcript.graduationApplicationId` |
| [GraduationApplicationModel](../GraduationApplication/README.md) | `previousApplicationId` |
| [IssuedDocumentModel](../IssuedDocument/README.md) | `certificate.graduationApplicationId` |
| [CertificateDecisionModel](../CertificateDecision/README.md) | `graduationApplicationId` |
| [DocumentIssuanceRequestModel](../DocumentIssuanceRequest/README.md) | `graduationApplicationId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Repeat the audit and the hold check just before conferral.
- Recognized credits count, so read AcademicCreditRecognition too.

## See also

- [Batch 14 financial policies and cost sharing](../designs/BATCH_14_FINANCIAL_POLICIES_AND_COST_SHARING.md)
- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 10 standing credits and graduation](../designs/BATCH_10_STANDING_CREDITS_AND_GRADUATION.md)
