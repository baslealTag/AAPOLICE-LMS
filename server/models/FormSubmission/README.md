# FormSubmissionModel

One person's answers to one version of a form, with optional reason and evidence files.

## Who uses it and when

- **Students or staff** fill it in as part of a request.
- **Reviewers** read it while deciding a WorkflowTask.
- **Other records** point to it: WorkflowInstance, admission, registration and exception requests.

## Example

```js
{ definitionId: lateRegistrationReasonV1, submittedBy: abebeUser, status: "submitted",
  answers: [ { fieldKey: "reason",   optionValue: "illness" },
             { fieldKey: "evidence", filePaths: ["/private/forms/clinic-letter.pdf"] } ] }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university. |
| `definitionId` | id of [FormDefinitionModel](../FormDefinition/README.md) |  |  | The exact form version answered. |
| `submittedBy` | id of [UserModel](../User/README.md) |  |  | Account that filled it in. |
| `answers[]` | list of objects, see below |  |  | One entry per answered question. |
| `reason` | text |  |  | General explanation for the whole request. |
| `attachmentEvidence[]` | list of: text |  |  | Files supporting the whole request, not one question. |
| `previousSubmissionId` | id of [FormSubmissionModel](../FormSubmission/README.md) |  |  | The earlier submission this one corrects. |
| `status` | `draft` \| `submitted` \| `withdrawn` |  | `draft` | See Lifecycle. |
| `submittedAt` | date |  |  | When it was sent. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `answers[]`

One entry per answered question. Exactly one value field should be filled, chosen by the question's type.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `fieldKey` | text (lowercased) |  |  | The question's `key` in the FormDefinition. |
| `textValue` | text |  |  | Answer to a `text` question. |
| `numberValue` | number |  |  | Answer to a `number` question. |
| `dateValue` | date |  |  | Answer to a `date` question. |
| `booleanValue` | true/false |  |  | Answer to a `boolean` question. |
| `optionValue` | text |  |  | Chosen value of a `select` question. |
| `optionValues[]` | list of: text |  |  | Chosen values of a `multiselect` question. |
| `filePaths[]` | list of: text |  |  | Uploaded files answering a `file` question. |

## Lifecycle

`draft` → `submitted`, or → `withdrawn` by the person who filled it in. A submitted form is not edited. A correction is a new FormSubmission with `previousSubmissionId` pointing to the old one, so reviewers can compare.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `definitionId`, `submittedBy`, `createdAt` | Lookup | One person's submissions of a form, newest first. |
| `tenantId`, `definitionId`, `status`, `submittedAt` | Lookup | Everyone's submissions of a form, newest first. |
| `tenantId`, `previousSubmissionId` | Lookup | Finds the correction of an earlier submission. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `definitionId` | [FormDefinitionModel](../FormDefinition/README.md) |
| `submittedBy` | [UserModel](../User/README.md) |
| `previousSubmissionId` | [FormSubmissionModel](../FormSubmission/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [FormSubmissionModel](../FormSubmission/README.md) | `previousSubmissionId` |
| [WorkflowInstanceModel](../WorkflowInstance/README.md) | `formSubmissionId` |
| [AdmissionApplicationModel](../AdmissionApplication/README.md) | `formSubmissionId` |
| [InitialStudentRegistrationModel](../InitialStudentRegistration/README.md) | `formSubmissionId` |
| [StudentTermRegistrationModel](../StudentTermRegistration/README.md) | `formSubmissionId` |
| [CourseSelectionRequestModel](../CourseSelectionRequest/README.md) | `formSubmissionId` |
| [AcademicCreditRecognitionModel](../AcademicCreditRecognition/README.md) | `formSubmissionId` |
| [HousingApplicationModel](../HousingApplication/README.md) | `formSubmissionId` |
| [StudentServiceRequestModel](../StudentServiceRequest/README.md) | `formSubmissionId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Check answers against the exact version in `definitionId`, not the newest one.
- Files are private. Check access before every download.
- The submitter must own the request the form is attached to.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 03 registration campaigns](../designs/BATCH_03_REGISTRATION_CAMPAIGNS.md)
