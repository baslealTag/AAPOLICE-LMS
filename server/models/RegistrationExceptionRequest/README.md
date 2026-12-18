# RegistrationExceptionRequestModel

**Purpose:** A request to give one named person a late chance in a window they missed.

## Example

Abebe missed term registration. His exception for that window is approved for Sep 12–14, and his StudentTermRegistration records `registrationExceptionRequestId`.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `campaignId` | RegistrationCampaignModel |
| `personId` | PersonModel |
| `admissionApplicationId` | AdmissionApplicationModel |
| `targetEnrollmentId` | StudentProgramEnrollmentModel |
| `requestedBy` | UserModel |
| `workflowDefinitionId` | WorkflowDefinitionModel |
| `workflowInstanceId` | WorkflowInstanceModel |
| `usage.subjectId` | refPath:usage.subjectType |
| `cancelledBy` | UserModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `importBatchId` (The import that created the record (only for imported records).); `createdBy` (The user who created the record.)

### Embedded ids (no `ref`)

These ObjectId fields have no `ref`, so Mongoose `populate` does not work on them. Most hold the `_id` of an item inside another document's array (load that document and find the item by id). `CONFUSING_FIELDS.md` explains each one.

- `campaignWindowId`
- `usage.subjectId`

### Pointed to by

| Model | Field |
| --- | --- |
| AdmissionApplicationModel | `registrationExceptionRequestId` |
| InitialStudentRegistrationModel | `registrationExceptionRequestId` |
| StudentTermRegistrationModel | `registrationExceptionRequestId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
