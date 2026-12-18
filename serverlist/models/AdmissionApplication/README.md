# AdmissionApplicationModel

**Purpose:** One person's application to one initial campaign window, with ranked program choices and the admission decision.

## Example

Selam applies in campaign "2026 intake" with choices 1) Mechanical, 2) Electrical. She is admitted to choice 1 and accepts; an InitialStudentRegistration starts from this application.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `campaignId` | RegistrationCampaignModel |
| `registrationExceptionRequestId` | RegistrationExceptionRequestModel |
| `personId` | PersonModel |
| `applicantUserId` | UserModel |
| `submittedOnBehalfBy` | UserModel |
| `cohortId` | CohortModel |
| `choices[].programId` | ProgramModel |
| `choices[].academicLevelId` | AcademicLevelModel |
| `choices[].studyModeId` | StudyModeModel |
| `choices[].campusId` | OrganizationUnitModel |
| `formSubmissionId` | FormSubmissionModel |
| `workflowDefinitionId` | WorkflowDefinitionModel |
| `workflowInstanceId` | WorkflowInstanceModel |
| `decision.decidedBy` | UserModel |
| `previousApplicationId` | AdmissionApplicationModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `importBatchId` (The import that created the record (only for imported records).); `createdBy` (The user who created the record.)

### Embedded ids (no `ref`)

These ObjectId fields have no `ref`, so Mongoose `populate` does not work on them. Most hold the `_id` of an item inside another document's array (load that document and find the item by id). `CONFUSING_FIELDS.md` explains each one.

- `campaignWindowId`
- `decision.admittedChoiceId`

### Pointed to by

| Model | Field |
| --- | --- |
| AdmissionApplicationModel | `previousApplicationId` |
| InitialStudentRegistrationModel | `admissionApplicationId` |
| RegistrationExceptionRequestModel | `admissionApplicationId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
