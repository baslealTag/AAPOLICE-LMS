# ImportBatchModel

One uploaded Excel file and how its import went: which template was used, how many rows succeeded, and where the error report is.

## Who uses it and when

- **The registrar or HR staff** upload a file and watch progress.
- **The import service** updates status and counters.
- **Imported records** point back with `importBatchId`, so a bad import can be traced.

## Example

```js
{ templateId: legacyStudentsV1, fileAssetId: "/private/imports/2026/students.xlsx", mode: "create",
  status: "partial", totalRows: 120, successfulRows: 117, failedRows: 2, skippedRows: 1,
  errorReportAssetId: "/private/imports/2026/students-errors.xlsx" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university. |
| `templateId` | id of [ImportTemplateModel](../ImportTemplate/README.md) |  |  | The template version used to read the columns. |
| `fileAssetId` | text |  |  | Path of the uploaded file. Text, not an id. |
| `idempotencyKey` | text |  |  | Key that stops the same upload being submitted twice, for example by a double click. |
| `fileChecksum` | text |  |  | Fingerprint of the file content, to notice the same file uploaded again. |
| `importedBy` | id of [UserModel](../User/README.md) |  |  | Who uploaded it. |
| `mode` | text |  | `create` | What rows may do. Intended values: create, update, upsert. Any text is accepted by the schema. |
| `status` | `uploaded` \| `validating` \| `ready` \| `running` \| `completed` \| `partial` \| `failed` \| `cancelled` |  | `uploaded` | See Lifecycle. |
| `totalRows` | number |  | `0` | Rows found in the file. |
| `successfulRows` | number |  | `0` | Rows imported. |
| `failedRows` | number |  | `0` | Rows with errors. |
| `skippedRows` | number |  | `0` | Rows deliberately not processed. |
| `startedAt` | date |  |  | When processing began. |
| `completedAt` | date |  |  | When it ended. |
| `errorReportAssetId` | text |  |  | Path of the generated error file. Text, not an id. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Lifecycle

| Status | Meaning |
| --- | --- |
| `uploaded` | File stored, nothing read yet |
| `validating` | Rows are being checked |
| `ready` | Checked, waiting for someone to confirm |
| `running` | Records are being written |
| `completed` | All rows done |
| `partial` | Finished, but some rows failed |
| `failed` | The import could not be carried out |
| `cancelled` | Stopped by a person |

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `idempotencyKey` | **Unique** | The same upload cannot be registered twice. The key is effectively **mandatory**: without it, only the first batch in a university can be saved. |
| `tenantId`, `status`, `createdAt` | Lookup | Batches by status, newest first. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `templateId` | [ImportTemplateModel](../ImportTemplate/README.md) |
| `importedBy` | [UserModel](../User/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [AcademicYearModel](../AcademicYear/README.md) | `importBatchId` |
| [AcademicTermModel](../AcademicTerm/README.md) | `importBatchId` |
| [CourseModel](../Course/README.md) | `importBatchId` |
| [CourseVersionModel](../CourseVersion/README.md) | `importBatchId` |
| [CurriculumVersionModel](../CurriculumVersion/README.md) | `importBatchId` |
| [GradingScaleVersionModel](../GradingScaleVersion/README.md) | `importBatchId` |
| [AcademicPolicyVersionModel](../AcademicPolicyVersion/README.md) | `importBatchId` |
| [StudentIdentifierModel](../StudentIdentifier/README.md) | `importBatchId` |
| [StudentEnrollmentGroupModel](../StudentEnrollmentGroup/README.md) | `importBatchId` |
| [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) | `importBatchId` |
| [StudentProgramPlacementModel](../StudentProgramPlacement/README.md) | `importBatchId` |
| [RegistrationCampaignModel](../RegistrationCampaign/README.md) | `importBatchId` |
| [ImportRowModel](../ImportRow/README.md) | `batchId` |
| [StudentModel](../Student/README.md) | `importBatchId` |
| [UserPositionModel](../UserPosition/README.md) | `importBatchId` |
| [AdmissionApplicationModel](../AdmissionApplication/README.md) | `importBatchId` |
| [InitialStudentRegistrationModel](../InitialStudentRegistration/README.md) | `importBatchId` |
| [RegistrationExceptionRequestModel](../RegistrationExceptionRequest/README.md) | `importBatchId` |
| [StudentClassGroupModel](../StudentClassGroup/README.md) | `importBatchId` |
| [CourseOfferingModel](../CourseOffering/README.md) | `importBatchId` |
| [TeachingAssignmentModel](../TeachingAssignment/README.md) | `importBatchId` |
| [StudentAdvisingAssignmentModel](../StudentAdvisingAssignment/README.md) | `importBatchId` |
| [StudentTermRegistrationModel](../StudentTermRegistration/README.md) | `importBatchId` |
| [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) | `importBatchId` |
| [LearningSpaceModel](../LearningSpace/README.md) | `importBatchId` |
| [CourseResultModel](../CourseResult/README.md) | `importBatchId` |
| [StudentHoldModel](../StudentHold/README.md) | `importBatchId` |
| [AcademicCreditRecognitionModel](../AcademicCreditRecognition/README.md) | `importBatchId` |
| [StudentAcademicStandingModel](../StudentAcademicStanding/README.md) | `importBatchId` |
| [DisciplinaryCaseModel](../DisciplinaryCase/README.md) | `importBatchId` |
| [ReadmissionRequestModel](../ReadmissionRequest/README.md) | `importBatchId` |
| [GraduationApplicationModel](../GraduationApplication/README.md) | `importBatchId` |
| [FeeScheduleVersionModel](../FeeScheduleVersion/README.md) | `importBatchId` |
| [StudentInvoiceModel](../StudentInvoice/README.md) | `importBatchId` |
| [PaymentModel](../Payment/README.md) | `importBatchId` |
| [StudentAccountTransactionModel](../StudentAccountTransaction/README.md) | `importBatchId` |
| [HousingRoomModel](../HousingRoom/README.md) | `importBatchId` |
| [HousingApplicationModel](../HousingApplication/README.md) | `importBatchId` |
| [HousingAllocationModel](../HousingAllocation/README.md) | `importBatchId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Always generate an `idempotencyKey`.
- Counters are written by the import service. Do not accept them from a request.
- A record missing from a new file is never deleted automatically.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
