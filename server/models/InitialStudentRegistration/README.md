# InitialStudentRegistrationModel

**Purpose:** An admitted applicant's first registration, which creates the Student, ID, program enrollment and placement when completed.

## Example

Selam's registration (`admissionApplicationId` → her application) is approved; `result` then points to her new Student, StudentIdentifier and StudentProgramEnrollment.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `admissionApplicationId` | AdmissionApplicationModel |
| `campaignId` | RegistrationCampaignModel |
| `registrationExceptionRequestId` | RegistrationExceptionRequestModel |
| `personId` | PersonModel |
| `userId` | UserModel |
| `placement.programId` | ProgramModel |
| `placement.academicLevelId` | AcademicLevelModel |
| `placement.studyModeId` | StudyModeModel |
| `placement.campusId` | OrganizationUnitModel |
| `placement.cohortId` | CohortModel |
| `placement.curriculumVersionId` | CurriculumVersionModel |
| `placement.academicPolicyVersionId` | AcademicPolicyVersionModel |
| `placement.pathwayVersionId` | ProgramPathwayVersionModel |
| `placement.enrollmentGroupId` | StudentEnrollmentGroupModel |
| `identityVerification.verifiedBy` | UserModel |
| `steps[].completedBy` | UserModel |
| `formSubmissionId` | FormSubmissionModel |
| `workflowDefinitionId` | WorkflowDefinitionModel |
| `workflowInstanceId` | WorkflowInstanceModel |
| `result.studentId` | StudentModel |
| `result.studentIdentifierId` | StudentIdentifierModel |
| `result.enrollmentId` | StudentProgramEnrollmentModel |
| `result.placementId` | StudentProgramPlacementModel |
| `result.tenantMembershipId` | TenantMembershipModel |
| `finalization.finalizedBy` | UserModel |
| `previousRegistrationId` | InitialStudentRegistrationModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `importBatchId` (The import that created the record (only for imported records).); `createdBy` (The user who created the record.)

### Embedded ids (no `ref`)

These ObjectId fields have no `ref`, so Mongoose `populate` does not work on them. Most hold the `_id` of an item inside another document's array (load that document and find the item by id). `CONFUSING_FIELDS.md` explains each one.

- `campaignWindowId`

### Pointed to by

| Model | Field |
| --- | --- |
| InitialStudentRegistrationModel | `previousRegistrationId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
