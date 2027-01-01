# AdmissionApplicationModel

One person's application to study: the programs they want in order, their earlier education, the review, and the decision.

## Who uses it and when

- **The applicant** fills it in, or staff do it for them.
- **Admission reviewers** decide through a workflow.
- **The applicant** accepts or declines the offer.
- **InitialStudentRegistration** starts from an accepted offer.

## Example

```js
{ applicationNumber: "APP-2027-000184", campaignId: intake2027, campaignWindowId: applicationWindow, personId: hana,
  choices: [ { preference: 1, programId: electrical }, { preference: 2, programId: civil } ],
  qualifications: [ { type: "national_exam", referenceNumber: "NE-2026-55120", score: 512, maximumScore: 600 } ],
  decision: { outcome: "admitted", admittedChoiceId: "<_id of choice 1>", offerExpiresAt: "2027-07-15",
              applicantResponse: "accepted" },
  status: "admitted", current: "yes" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `applicationNumber` | text |  |  | Number made by the system. May be empty while a draft. Its look is set in [RecordNumberFormatModel](../RecordNumberFormat/README.md). |
| `campaignId` | id of [RegistrationCampaignModel](../RegistrationCampaign/README.md) |  |  | Admission campaign applied to. |
| `campaignWindowId` | id (no `ref`) |  |  | The application window, an item in the campaign's `windows[]`. |
| `registrationExceptionRequestId` | id of [RegistrationExceptionRequestModel](../RegistrationExceptionRequest/README.md) |  |  | Approved exception, when applying after the window closed. |
| `personId` | id of [PersonModel](../Person/README.md) |  |  | The applicant. |
| `applicantUserId` | id of [UserModel](../User/README.md) |  |  | Account that owns the application. |
| `submittedOnBehalfBy` | id of [UserModel](../User/README.md) |  |  | Staff member who filed it for the applicant. Empty when they did it themselves. |
| `cohortId` | id of [CohortModel](../Cohort/README.md) |  |  | Intake applied for. |
| `choices[]` | list of objects, see below |  |  | Programs wanted. |
| `qualifications[]` | list of objects, see below |  |  | Earlier education and exams. |
| `formSubmissionId` | id of [FormSubmissionModel](../FormSubmission/README.md) |  |  | Answers to the campaign's extra form. |
| `reviewAssignment` | object, see below |  |  | Whether the application has been given to a reviewing team yet. |
| `workflowDefinitionId` | id of [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |  |  | Approval route used. |
| `workflowInstanceId` | id of [WorkflowInstanceModel](../WorkflowInstance/README.md) |  |  | The running review. |
| `decision` | object, see below |  |  | The result and the applicant's answer. |
| `status` | `draft` \| `submitted` \| `under_review` \| `admitted` \| `waitlisted` \| `rejected` \| `withdrawn` \| `cancelled` |  | `draft` | See Lifecycle. |
| `current` | `yes` \| `no` |  | `yes` | `yes` for the live application, `no` for one replaced by a later attempt. |
| `previousApplicationId` | id of [AdmissionApplicationModel](../AdmissionApplication/README.md) |  |  | The earlier attempt this one follows. |
| `submittedAt` | date |  |  | When it was submitted. |
| `withdrawnAt` | date |  |  | When the applicant withdrew it. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `choices[]`

Programs wanted. Each has an `_id` that the decision names.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `preference` | number |  |  | 1 = first choice. |
| `programId` | id of [ProgramModel](../Program/README.md) |  |  | Program. |
| `academicLevelId` | id of [AcademicLevelModel](../AcademicLevel/README.md) |  |  | Level. |
| `studyModeId` | id of [StudyModeModel](../StudyMode/README.md) |  |  | Study mode. |
| `campusId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Campus. |

### `qualifications[]`

Earlier education and exams.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `type` | `secondary_certificate` \| `national_exam` \| `diploma` \| `degree` \| `other` |  |  | Kind of qualification. |
| `institutionName` | Amharic + English text |  |  | School or university. |
| `referenceNumber` | text |  |  | Certificate or exam number. |
| `score` | number |  |  | Score obtained. |
| `maximumScore` | number |  |  | Highest possible score, needed to understand `score`. |
| `completedAt` | date |  |  | When it was obtained. |
| `documentPaths[]` | list of: text |  |  | Paths of private scans. |

### `reviewAssignment`

Whether the application has been given to a reviewing team yet. It does not say who the reviewer is.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `state` | `not_required` \| `awaiting_assignment` \| `assigned` |  | `awaiting_assignment` | `not_required`, `awaiting_assignment` or `assigned`. |
| `attempts` | number |  | `0` | How often the system tried to assign it. |
| `lastAttemptAt` | date |  |  | Last try. |
| `lastFailureReason` | text |  |  | Why it could not be assigned. |

### `decision`

The result and the applicant's answer.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `outcome` | `none` \| `admitted` \| `waitlisted` \| `rejected` |  | `none` | The university's decision. |
| `admittedChoiceId` | id (no `ref`) |  |  | Which of `choices[]` was accepted. |
| `decidedAt` | date |  |  | When. |
| `decidedBy` | id of [UserModel](../User/README.md) |  |  | By whom. |
| `note` | Amharic + English text |  |  | Remark, such as a reason for rejection. |
| `offerExpiresAt` | date |  |  | Last moment to accept. |
| `applicantResponse` | `pending` \| `accepted` \| `declined` |  | `pending` | The **applicant's** answer to the offer. |
| `respondedAt` | date |  |  | When they answered. |

## Lifecycle

| Status | Meaning |
| --- | --- |
| `draft` | Being filled in |
| `submitted` | Sent, not yet under review |
| `under_review` | With reviewers |
| `admitted` | Offer made |
| `waitlisted` | May be admitted if a place becomes free |
| `rejected` | Not admitted |
| `withdrawn` | Stopped by the applicant |
| `cancelled` | Stopped by the university |

`waitlisted` can become `admitted`. A rejected application is never reopened. If another attempt is allowed, a new application is made with `previousApplicationId`, and the old one gets `current: "no"`.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `applicationNumber` | **Unique**, only when `applicationNumber` is set | Each application number exists once. |
| `tenantId`, `campaignId`, `personId` | **Unique**, only when `current` is `yes` and `campaignId` is set and `personId` is set | One live application per person per campaign. |
| `tenantId`, `campaignId`, `campaignWindowId`, `status`, `submittedAt` | Lookup | Work list of a window, newest first. |
| `tenantId`, `personId`, `createdAt` | Lookup | A person's applications. |
| `tenantId`, `applicantUserId` | Lookup | Makes it fast to find records by `applicantUserId`. |
| `tenantId`, `cohortId`, `status` | Lookup | Makes it fast to find records by `cohortId`, `status`. |
| `tenantId`, `choices.programId`, `status` | Lookup | Applicants for a program. |
| `tenantId`, `reviewAssignment.state`, `status` | Lookup | Applications still waiting for a team. |
| `tenantId`, `workflowInstanceId` | **Unique**, only when `workflowInstanceId` is set | One review belongs to one application. |
| `tenantId`, `previousApplicationId` | Lookup | Makes it fast to find records by `previousApplicationId`. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `campaignId` | [RegistrationCampaignModel](../RegistrationCampaign/README.md) |
| `registrationExceptionRequestId` | [RegistrationExceptionRequestModel](../RegistrationExceptionRequest/README.md) |
| `personId` | [PersonModel](../Person/README.md) |
| `applicantUserId` | [UserModel](../User/README.md) |
| `submittedOnBehalfBy` | [UserModel](../User/README.md) |
| `cohortId` | [CohortModel](../Cohort/README.md) |
| `choices[].programId` | [ProgramModel](../Program/README.md) |
| `choices[].academicLevelId` | [AcademicLevelModel](../AcademicLevel/README.md) |
| `choices[].studyModeId` | [StudyModeModel](../StudyMode/README.md) |
| `choices[].campusId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `formSubmissionId` | [FormSubmissionModel](../FormSubmission/README.md) |
| `workflowDefinitionId` | [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |
| `workflowInstanceId` | [WorkflowInstanceModel](../WorkflowInstance/README.md) |
| `decision.decidedBy` | [UserModel](../User/README.md) |
| `previousApplicationId` | [AdmissionApplicationModel](../AdmissionApplication/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Ids without a `ref`** (`populate` does not work on these; the field tables say what each one identifies): `campaignWindowId`, `decision.admittedChoiceId`.

**Pointed to by**

| Model | Field |
| --- | --- |
| [AdmissionApplicationModel](../AdmissionApplication/README.md) | `previousApplicationId` |
| [InitialStudentRegistrationModel](../InitialStudentRegistration/README.md) | `admissionApplicationId` |
| [RegistrationExceptionRequestModel](../RegistrationExceptionRequest/README.md) | `admissionApplicationId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Registration may start only when `outcome` is `admitted` and `applicantResponse` is `accepted`.
- Every choice must lie inside the campaign's programs, levels, modes and campuses.
- Preferences must not repeat.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 04 admission and initial registration](../designs/BATCH_04_ADMISSION_AND_INITIAL_REGISTRATION.md)
