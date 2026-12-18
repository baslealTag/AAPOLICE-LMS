# FormSubmissionModel

**Purpose:** One person's answers to a form definition.

## Example

Abebe submits `late_registration_reason` v1: `definitionId` → that form, `answers: [{fieldKey: "reason", textValue: "I was sick"}]`. His exception request links to this submission.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `definitionId` | FormDefinitionModel |
| `submittedBy` | UserModel |
| `previousSubmissionId` | FormSubmissionModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| FormSubmissionModel | `previousSubmissionId` |
| WorkflowInstanceModel | `formSubmissionId` |
| AdmissionApplicationModel | `formSubmissionId` |
| InitialStudentRegistrationModel | `formSubmissionId` |
| StudentTermRegistrationModel | `formSubmissionId` |
| CourseSelectionRequestModel | `formSubmissionId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
