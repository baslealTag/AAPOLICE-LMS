# AcademicCreditRecognitionModel

A request to count earlier or outside study toward a student's program, course by course. It covers transfers, exemptions, substitutions and prior learning.

## Who uses it and when

- **The student or registrar** enters the earlier courses.
- **The department** accepts or rejects each one.
- **Standing, graduation and transcripts** add the accepted credits.

## Example

```js
{ requestNumber: "CR-2026-0008", enrollmentId: saraBsc, curriculumVersionId: mech2026, recognitionType: "external_transfer",
  sourceInstitution: { name: { en: "Addis Ababa University", am: "አዲስ አበባ ዩኒቨርሲቲ" }, country: "Ethiopia" },
  lines: [ { requirementId: math101InMech, sourceCourses: [ { code: "CALC1", credits: 4, gradeLabel: "B+" } ],
             recognizedCredits: 3, countsTowardGpa: "no", decision: "accepted" } ],
  totalRecognizedCredits: 3, effectiveTermId: s1_2026, status: "approved" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `requestNumber` | text |  |  | Number people use. Given by the system. Its look is set in [RecordNumberFormatModel](../RecordNumberFormat/README.md). |
| `studentId` | id of [StudentModel](../Student/README.md) |  |  | The student. |
| `enrollmentId` | id of [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |  |  | Program that **receives** the credits. |
| `curriculumVersionId` | id of [CurriculumVersionModel](../CurriculumVersion/README.md) |  |  | That program's curriculum. |
| `recognitionType` | `external_transfer` \| `internal_transfer` \| `prior_learning` \| `exemption` \| `substitution` |  |  | Kind of recognition. See the table in CONFUSING_FIELDS. |
| `sourceInstitution` | object, see below |  |  | Where the study was done. |
| `sourceEnrollmentId` | id of [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |  |  | Earlier program at this university. For `internal_transfer`. |
| `lines[]` | list of objects, see below |  |  | One entry for each curriculum requirement to be covered. |
| `totalRecognizedCredits` | number |  | `0` | Sum of accepted lines. Calculated by the system. |
| `reason` | Amharic + English text |  |  | Why the student asks. |
| `documentPaths[]` | list of: text |  |  | Paths of private files, such as the old transcript. |
| `formSubmissionId` | id of [FormSubmissionModel](../FormSubmission/README.md) |  |  | Answers to an extra form. |
| `workflowDefinitionId` | id of [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |  |  | Approval route used. |
| `workflowInstanceId` | id of [WorkflowInstanceModel](../WorkflowInstance/README.md) |  |  | The running approval. |
| `effectiveTermId` | id of [AcademicTermModel](../AcademicTerm/README.md) |  |  | First term whose standing counts these credits. |
| `previousRecognitionId` | id of [AcademicCreditRecognitionModel](../AcademicCreditRecognition/README.md) |  |  | The earlier request it follows. |
| `submittedAt` | date |  |  | When it was sent. |
| `withdrawnAt` | date |  |  | When it was taken back. |
| `approvedAt` | date |  |  | When it was approved. |
| `approvedBy` | id of [UserModel](../User/README.md) |  |  | Who approved it. |
| `revokedAt` | date |  |  | When the approval was taken back. |
| `revokedBy` | id of [UserModel](../User/README.md) |  |  | Who took it back. |
| `revocationReason` | Amharic + English text |  |  | Why. |
| `status` | `draft` \| `submitted` \| `under_review` \| `approved` \| `rejected` \| `withdrawn` \| `revoked` |  | `draft` | See Lifecycle. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `sourceInstitution`

Where the study was done. For `external_transfer`.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `name` | Amharic + English text |  |  | Institution. |
| `country` | text |  |  | Country. |
| `programName` | Amharic + English text |  |  | Program there. |

### `lines[]`

One entry for each curriculum requirement to be covered.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `requirementId` | id (no `ref`) |  |  | Item in the curriculum's `requirements[]`. |
| `sourceCourses[]` | list of objects, see below |  |  | Earlier courses used as proof. |
| `recognizedCredits` | number |  |  | Credits accepted here. Never more than the requirement has. |
| `gradeLabel` | text |  |  | Recognized grade. Used only when it counts toward GPA. |
| `gradePoint` | number |  |  | Points of that grade. |
| `countsTowardGpa` | `yes` \| `no` |  | `no` | Whether the grade enters the GPA. Default `no`. |
| `decision` | `pending` \| `accepted` \| `rejected` |  | `pending` | `pending`, `accepted` or `rejected`, for this line only. |
| `decisionNote` | Amharic + English text |  |  | Reason for the decision. |

### `lines[].sourceCourses[]`

Earlier courses used as proof. Several may cover one requirement.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `code` | text |  |  | Course code there. |
| `name` | Amharic + English text |  |  | Course name there. |
| `credits` | number |  |  | Credits given there. |
| `gradeLabel` | text |  |  | Grade given there. |
| `completedAt` | date |  |  | When it was passed. |
| `courseResultId` | id of [CourseResultModel](../CourseResult/README.md) |  |  | The grade here, if it was passed at this university. |

## Lifecycle

`draft` → `submitted` → `under_review` → `approved` or `rejected`. `withdrawn` = taken back by the student. `revoked` = approved, but later cancelled, for example because a document was false.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `requestNumber` | **Unique**, only when `requestNumber` is set | Numbers do not repeat. |
| `tenantId`, `enrollmentId`, `status` | Lookup | Recognized credits of an enrollment. |
| `tenantId`, `enrollmentId`, `lines.requirementId` | Lookup | Is this requirement already recognized? For searching only. |
| `tenantId`, `studentId`, `status` | Lookup | A student's requests. |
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
| `curriculumVersionId` | [CurriculumVersionModel](../CurriculumVersion/README.md) |
| `sourceEnrollmentId` | [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |
| `lines[].sourceCourses[].courseResultId` | [CourseResultModel](../CourseResult/README.md) |
| `formSubmissionId` | [FormSubmissionModel](../FormSubmission/README.md) |
| `workflowDefinitionId` | [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |
| `workflowInstanceId` | [WorkflowInstanceModel](../WorkflowInstance/README.md) |
| `effectiveTermId` | [AcademicTermModel](../AcademicTerm/README.md) |
| `previousRecognitionId` | [AcademicCreditRecognitionModel](../AcademicCreditRecognition/README.md) |
| `approvedBy` | [UserModel](../User/README.md) |
| `revokedBy` | [UserModel](../User/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Ids without a `ref`** (`populate` does not work on these; the field tables say what each one identifies): `lines[].requirementId`.

**Pointed to by**

| Model | Field |
| --- | --- |
| [IssuedDocumentModel](../IssuedDocument/README.md) | `transcript.recognizedCredits[].creditRecognitionId` |
| [AcademicCreditRecognitionModel](../AcademicCreditRecognition/README.md) | `previousRecognitionId` |
| [StudentAcademicStandingModel](../StudentAcademicStanding/README.md) | `creditRecognitionIds[]` |
| [GraduationApplicationModel](../GraduationApplication/README.md) | `audit.requirements[].creditRecognitionId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Count only lines with `decision: "accepted"` in a request with `status: "approved"`.
- A requirement may be recognized once, and not if the course was already passed. No index checks this.
- Revoking needs new standing versions from `effectiveTermId` onward.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 10 standing credits and graduation](../designs/BATCH_10_STANDING_CREDITS_AND_GRADUATION.md)
