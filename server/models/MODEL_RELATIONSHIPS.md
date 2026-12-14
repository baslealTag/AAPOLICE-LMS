# Model Relationship Map

This document lists every Mongoose `ref` relationship declared across the current model files under `server/models/`, including top-level ObjectId refs, array-of-ref fields, and nested/embedded ref fields. Model names are the registered names from `models/index.js` (e.g. `OrganizationModel`, `UserModel`). Every row below corresponds to an actual `ref: "SomeModel"` declaration found in the source files; nothing is inferred beyond the field names and comments in those files.

## Model Reference

| Model | File | Purpose |
| --- | --- | --- |
| ProductModel | Product/ProductModel.js | Product catalog entry (name, sku, price, stock, category). |
| AcademicYearModel | AcademicYear/AcademicYearModel.js | Academic year calendar record for a tenant, with organization unit, study modes, and academic levels. |
| AcademicTermModel | AcademicTerm/AcademicTermModel.js | Term within an academic year, with embedded dated events. |
| CourseModel | Course/CourseModel.js | Course catalog entry with a current version pointer. |
| CourseVersionModel | CourseVersion/CourseVersionModel.js | Versioned course content (name, contact hours, learning outcomes, syllabus). |
| AcademicLevelModel | AcademicLevel/AcademicLevelModel.js | Academic level (undergraduate, graduate, etc.) with code and number. |
| CohortModel | Cohort/CohortModel.js | Intake cohort with start/end dates. |
| EnrollmentGroupTypeModel | EnrollmentGroupType/EnrollmentGroupTypeModel.js | Type of student enrollment group (fast-track, dual-degree, concurrent study). |
| ProgramModel | Program/ProgramModel.js | Academic program with type, academic levels, and organization unit. |
| ProgramTypeModel | ProgramType/ProgramTypeModel.js | Program type category (TVET, Degree, Diploma, etc.). |
| ProgramPathwayVersionModel | ProgramPathwayVersion/ProgramPathwayVersionModel.js | Versioned pathway definition linking entry and decision programs. |
| ProgramPathwayModel | ProgramPathway/ProgramPathwayModel.js | A pathway edge from one program to another within a pathway version. |
| PathwayChoiceWindowModel | PathwayChoiceWindow/PathwayChoiceWindowModel.js | Publishing window for pathway choices, with approval and choice workflows and options. |
| CurriculumVersionModel | CurriculumVersion/CurriculumVersionModel.js | Versioned curriculum: requirements, prerequisites, and completion rules. |
| GradingScaleVersionModel | GradingScaleVersion/GradingScaleVersionModel.js | Versioned grading scale with bands and special grades. |
| AcademicPolicyVersionModel | AcademicPolicyVersion/AcademicPolicyVersionModel.js | Versioned academic policy: scope, credit load, registration, GPA, standing, progression, graduation rules. |
| StudentIdentifierModel | StudentIdentifier/StudentIdentifierModel.js | Student number/identifier assignment record. |
| StudentEnrollmentGroupModel | StudentEnrollmentGroup/StudentEnrollmentGroupModel.js | Links a student to an enrollment group type. |
| StudentProgramEnrollmentModel | StudentProgramEnrollment/StudentProgramEnrollmentModel.js | A student's enrollment in a program with admission-time version pins. |
| StudentProgramPlacementModel | StudentProgramPlacement/StudentProgramPlacementModel.js | A placement stage of an enrollment under a pathway. |
| StudentPathwayChoiceModel | StudentPathwayChoice/StudentPathwayChoiceModel.js | A student's ranked pathway preferences and final choice for a window. |
| StudyModeModel | StudyMode/StudyModeModel.js | Study mode (regular, evening, online, etc.). |
| PlatformSessionModel | PlatformSession/PlatformSessionModel.js | Platform-level login session/token record. |
| ActiveSessionModel | ActiveSession/ActiveSessionModel.js | Tenant-scoped active session record with membership and portal. |
| AuditLogModel | Audit/AuditLogModel.js | Audit log entry for tenant or platform events. |
| CMSContentModel | CMSContent/CMSContentModel.js | CMS page/announcement content with revision and optional workflow. |
| DelegationModel | Delegation/DelegationModel.js | Delegation of permissions from one position/user to another. |
| DocumentRevocationModel | DocumentRevocation/DocumentRevocationModel.js | Revocation record for an issued document. |
| LetterHeaderFooterVersionModel | LetterHeaderFooterVersion/LetterHeaderFooterVersionModel.js | Versioned letterhead/footer template. |
| FormDefinitionModel | FormDefinition/FormDefinitionModel.js | Versioned form definition with fields, options, and constraints. |
| FormSubmissionModel | FormSubmission/FormSubmissionModel.js | A submission of a form definition with answers and evidence. |
| RegistrationCampaignModel | RegistrationCampaign/RegistrationCampaignModel.js | Registration campaign with windows, review assignment, and approval workflow. |
| GroupModel | Group/GroupModel.js | Permission group. |
| IPModel | IP/IPModel.js | IP allow/deny rule for a tenant. |
| ImportBatchModel | ImportBatch/ImportBatchModel.js | An import batch of an uploaded file against a template. |
| ImportRowModel | ImportRow/ImportRowModel.js | A single row of an import batch with normalized data and result ids. |
| ImportTargetModel | ImportTarget/ImportTargetModel.js | Import target definition with field keys, aliases, and data types. |
| ImportTemplateModel | ImportTemplate/ImportTemplateModel.js | Import template mapping columns to a target's fields. |
| IssuedDocumentModel | IssuedDocument/IssuedDocumentModel.js | An issued document with verification data and signatories. |
| NotificationModel | Notification/NotificationModel.js | Notification queued for a tenant membership. |
| OrganizationIntegrationModel | OrganizationIntegration/OrganizationIntegrationModel.js | External integration config with a permission scope. |
| OrganizationUnitTypeModel | OrganizationUnitType/OrganizationUnitTypeModel.js | Organization unit type with allowed parent types. |
| OrganizationUnitModel | OrganizationUnit/OrganizationUnitModel.js | Organization unit node (campus/college/department) with parent link. |
| OrganizationModel | Organization/OrganizationModel.js | Tenant/organization with an optional parent organization. |
| PermissionCategoryModel | PermissionCategory/PermissionCategoryModel.js | Category that groups permissions. |
| PermissionModel | Permission/PermissionModel.js | A permission with a category. |
| PersonModel | Person/PersonModel.js | Person record shared across tenants. |
| StaffAccessModel | StaffAccess/StaffAccessModel.js | Staff access grant (membership + org unit + groups/permissions). |
| StudentModel | Student/StudentModel.js | Student record linked to a person. |
| TenantMembershipModel | TenantMembership/TenantMembershipModel.js | Membership of a user (and optional student) in a tenant. |
| UserPositionModel | UserPosition/UserPositionModel.js | A staff position held by a person in an organization unit. |
| UserModel | User/UserModel.js | Login user account linked to a person. |
| WorkflowDefinitionModel | WorkflowDefinition/WorkflowDefinitionModel.js | Versioned workflow definition with approval steps. |
| WorkflowInstanceModel | WorkflowInstance/WorkflowInstanceModel.js | An instance of a workflow definition for a subject. |
| WorkflowTaskModel | WorkflowTask/WorkflowTaskModel.js | A task/step within a workflow instance. |

## Relationships by Model

### ProductModel

No outgoing references.

### AcademicYearModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| organizationUnitId | OrganizationUnitModel | many-to-one |
| studyModeIds[] | StudyModeModel | one-to-many |
| academicLevelIds[] | AcademicLevelModel | one-to-many |
| importBatchId | ImportBatchModel | many-to-one |
| createdBy | UserModel | many-to-one |

### AcademicTermModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| academicYearId | AcademicYearModel | many-to-one |
| importBatchId | ImportBatchModel | many-to-one |
| createdBy | UserModel | many-to-one |

### CourseModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| organizationUnitId | OrganizationUnitModel | many-to-one |
| currentVersionId | CourseVersionModel | many-to-one |
| importBatchId | ImportBatchModel | many-to-one |
| createdBy | UserModel | many-to-one |

### CourseVersionModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| courseId | CourseModel | many-to-one |
| academicLevelIds[] | AcademicLevelModel | one-to-many |
| previousVersionId | CourseVersionModel | many-to-one |
| importBatchId | ImportBatchModel | many-to-one |
| createdBy | UserModel | many-to-one |

### AcademicLevelModel

| Field | References | Kind |
| --- | --- | --- |
| createdBy | UserModel | many-to-one |

### CohortModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| createdBy | UserModel | many-to-one |

### EnrollmentGroupTypeModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| createdBy | UserModel | many-to-one |

### ProgramModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| academicLevels[] | AcademicLevelModel | one-to-many |
| programType | ProgramTypeModel | many-to-one |
| organizationUnitId | OrganizationUnitModel | many-to-one |
| createdBy | UserModel | many-to-one |

### ProgramTypeModel

| Field | References | Kind |
| --- | --- | --- |
| createdBy | UserModel | many-to-one |

### ProgramPathwayVersionModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| entryProgramId | ProgramModel | many-to-one |
| decisionProgramId | ProgramModel | many-to-one |
| supersedesVersionId | ProgramPathwayVersionModel | many-to-one |
| createdBy | UserModel | many-to-one |

### ProgramPathwayModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| versionId | ProgramPathwayVersionModel | many-to-one |
| fromProgramId | ProgramModel | many-to-one |
| toProgramId | ProgramModel | many-to-one |
| createdBy | UserModel | many-to-one |

### PathwayChoiceWindowModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| organizationUnitId | OrganizationUnitModel | many-to-one |
| entryProgramId | ProgramModel | many-to-one |
| decisionProgramId | ProgramModel | many-to-one |
| pathwayVersionId | ProgramPathwayVersionModel | many-to-one |
| formDefinitionId | FormDefinitionModel | many-to-one |
| approvalWorkflowDefinitionId | WorkflowDefinitionModel | many-to-one |
| choiceWorkflowDefinitionId | WorkflowDefinitionModel | many-to-one |
| cohortIds[] | CohortModel | one-to-many |
| excludedEnrollments[].enrollmentId | StudentProgramEnrollmentModel | many-to-one |
| targetEnrollmentId | StudentProgramEnrollmentModel | many-to-one |
| options[].pathwayId | ProgramPathwayModel | many-to-one |
| options[].programId | ProgramModel | many-to-one |
| approvalWorkflowInstanceId | WorkflowInstanceModel | many-to-one |
| createdBy | UserModel | many-to-one |

### CurriculumVersionModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| programId | ProgramModel | many-to-one |
| academicLevelIds[] | AcademicLevelModel | one-to-many |
| studyModeIds[] | StudyModeModel | one-to-many |
| requirements[].courseVersionId | CourseVersionModel | many-to-one |
| requirements[].academicLevelId | AcademicLevelModel | many-to-one |
| requirements[].prerequisites[].courseId | CourseModel | many-to-one |
| requirements[].prerequisites[].acceptedCourseVersionIds[] | CourseVersionModel | one-to-many |
| requirements[].corequisiteCourseIds[] | CourseModel | one-to-many |
| previousVersionId | CurriculumVersionModel | many-to-one |
| importBatchId | ImportBatchModel | many-to-one |
| createdBy | UserModel | many-to-one |

### GradingScaleVersionModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| previousVersionId | GradingScaleVersionModel | many-to-one |
| importBatchId | ImportBatchModel | many-to-one |
| createdBy | UserModel | many-to-one |

### AcademicPolicyVersionModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| organizationUnitId | OrganizationUnitModel | many-to-one |
| programIds[] | ProgramModel | one-to-many |
| academicLevelIds[] | AcademicLevelModel | one-to-many |
| studyModeIds[] | StudyModeModel | one-to-many |
| campusIds[] | OrganizationUnitModel | one-to-many |
| gradingScaleVersionId | GradingScaleVersionModel | many-to-one |
| creditLoadRules.underloadWorkflowDefinitionId | WorkflowDefinitionModel | many-to-one |
| creditLoadRules.overloadWorkflowDefinitionId | WorkflowDefinitionModel | many-to-one |
| previousVersionId | AcademicPolicyVersionModel | many-to-one |
| importBatchId | ImportBatchModel | many-to-one |
| createdBy | UserModel | many-to-one |

### StudentIdentifierModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| studentId | StudentModel | many-to-one |
| importBatchId | ImportBatchModel | many-to-one |
| createdBy | UserModel | many-to-one |

### StudentEnrollmentGroupModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| studentId | StudentModel | many-to-one |
| groupTypeId | EnrollmentGroupTypeModel | many-to-one |
| importBatchId | ImportBatchModel | many-to-one |
| createdBy | UserModel | many-to-one |

### StudentProgramEnrollmentModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| studentId | StudentModel | many-to-one |
| studentIdentifierId | StudentIdentifierModel | many-to-one |
| enrollmentGroupId | StudentEnrollmentGroupModel | many-to-one |
| programId | ProgramModel | many-to-one |
| curriculumVersionId | CurriculumVersionModel | many-to-one |
| academicPolicyVersionId | AcademicPolicyVersionModel | many-to-one |
| pathwayVersionId | ProgramPathwayVersionModel | many-to-one |
| campusId | OrganizationUnitModel | many-to-one |
| cohortId | CohortModel | many-to-one |
| studyModeId | StudyModeModel | many-to-one |
| previousEnrollmentId | StudentProgramEnrollmentModel | many-to-one |
| importBatchId | ImportBatchModel | many-to-one |
| createdBy | UserModel | many-to-one |

### StudentProgramPlacementModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| enrollmentId | StudentProgramEnrollmentModel | many-to-one |
| programId | ProgramModel | many-to-one |
| curriculumVersionId | CurriculumVersionModel | many-to-one |
| academicPolicyVersionId | AcademicPolicyVersionModel | many-to-one |
| previousPlacementId | StudentProgramPlacementModel | many-to-one |
| pathwayId | ProgramPathwayModel | many-to-one |
| workflowInstanceId | WorkflowInstanceModel | many-to-one |
| studentChoiceId | StudentPathwayChoiceModel | many-to-one |
| importBatchId | ImportBatchModel | many-to-one |
| createdBy | UserModel | many-to-one |

### StudentPathwayChoiceModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| windowId | PathwayChoiceWindowModel | many-to-one |
| enrollmentId | StudentProgramEnrollmentModel | many-to-one |
| currentPlacementId | StudentProgramPlacementModel | many-to-one |
| workflowInstanceId | WorkflowInstanceModel | many-to-one |
| createdBy | UserModel | many-to-one |

### StudyModeModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| createdBy | UserModel | many-to-one |

### PlatformSessionModel

| Field | References | Kind |
| --- | --- | --- |
| userId | UserModel | many-to-one |
| revokedBy | UserModel | many-to-one |
| createdBy | UserModel | many-to-one |

### ActiveSessionModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| userId | UserModel | many-to-one |
| membershipId | TenantMembershipModel | many-to-one |
| revokedBy | UserModel | many-to-one |
| createdBy | UserModel | many-to-one |

### AuditLogModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| targetTenantId | OrganizationModel | many-to-one |
| actorId | UserModel | many-to-one |
| actingForId | UserModel | many-to-one |
| delegationId | DelegationModel | many-to-one |
| createdBy | UserModel | many-to-one |

### CMSContentModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| organizationUnitId | OrganizationUnitModel | many-to-one |
| workflowInstanceId | WorkflowInstanceModel | many-to-one |
| publishedBy | UserModel | many-to-one |
| createdBy | UserModel | many-to-one |

### DelegationModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| fromPosition | UserPositionModel | many-to-one |
| organizationUnitId | OrganizationUnitModel | many-to-one |
| delegator | UserModel | many-to-one |
| delegatee | UserModel | many-to-one |
| permissionIds[] | PermissionModel | one-to-many |
| revokedBy | UserModel | many-to-one |
| activatedBy | UserModel | many-to-one |
| rejectedBy | UserModel | many-to-one |
| createdBy | UserModel | many-to-one |

### DocumentRevocationModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| documentId | IssuedDocumentModel | many-to-one |
| revokedBy | UserModel | many-to-one |
| createdBy | UserModel | many-to-one |

### LetterHeaderFooterVersionModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| organizationUnitId | OrganizationUnitModel | many-to-one |
| cohortIds[] | CohortModel | one-to-many |
| createdBy | UserModel | many-to-one |

### FormDefinitionModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| previousVersionId | FormDefinitionModel | many-to-one |
| createdBy | UserModel | many-to-one |

### FormSubmissionModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| definitionId | FormDefinitionModel | many-to-one |
| submittedBy | UserModel | many-to-one |
| previousSubmissionId | FormSubmissionModel | many-to-one |
| createdBy | UserModel | many-to-one |

### RegistrationCampaignModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| organizationUnitId | OrganizationUnitModel | many-to-one |
| academicTermId | AcademicTermModel | many-to-one |
| cohortIds[] | CohortModel | one-to-many |
| programIds[] | ProgramModel | one-to-many |
| academicLevelIds[] | AcademicLevelModel | one-to-many |
| studyModeIds[] | StudyModeModel | one-to-many |
| campusIds[] | OrganizationUnitModel | one-to-many |
| targetEnrollmentId | StudentProgramEnrollmentModel | many-to-one |
| windows[].formDefinitionId | FormDefinitionModel | many-to-one |
| windows[].reviewAssignment.workflowDefinitionId | WorkflowDefinitionModel | many-to-one |
| windows[].reviewAssignment.groups[].workflowDefinitionId | WorkflowDefinitionModel | many-to-one |
| windows[].reviewAssignment.groups[].stepAssignments[].approverOrgUnitIds[] | OrganizationUnitModel | one-to-many |
| approvalWorkflowDefinitionId | WorkflowDefinitionModel | many-to-one |
| approvalWorkflowInstanceId | WorkflowInstanceModel | many-to-one |
| previousVersionId | RegistrationCampaignModel | many-to-one |
| importBatchId | ImportBatchModel | many-to-one |
| createdBy | UserModel | many-to-one |

### GroupModel

| Field | References | Kind |
| --- | --- | --- |
| lstOfPrms[] | PermissionModel | one-to-many |
| createdBy | UserModel | many-to-one |

### IPModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| createdBy | UserModel | many-to-one |

### ImportBatchModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| templateId | ImportTemplateModel | many-to-one |
| importedBy | UserModel | many-to-one |
| createdBy | UserModel | many-to-one |

### ImportRowModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| batchId | ImportBatchModel | many-to-one |
| result.studentIdentifierId | StudentIdentifierModel | many-to-one |
| result.enrollmentGroupId | StudentEnrollmentGroupModel | many-to-one |
| result.programEnrollmentId | StudentProgramEnrollmentModel | many-to-one |
| result.programPlacementId | StudentProgramPlacementModel | many-to-one |
| result.personId | PersonModel | many-to-one |
| result.studentId | StudentModel | many-to-one |
| result.appointmentId | UserPositionModel | many-to-one |
| createdBy | UserModel | many-to-one |

### ImportTargetModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| createdBy | UserModel | many-to-one |

### ImportTemplateModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| targetId | ImportTargetModel | many-to-one |
| createdBy | UserModel | many-to-one |

### IssuedDocumentModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| letterHeaderFooterVersionId | LetterHeaderFooterVersionModel | many-to-one |
| studentId | StudentModel | many-to-one |
| programEnrollmentId | StudentProgramEnrollmentModel | many-to-one |
| requestedBy | UserModel | many-to-one |
| issuedBy | UserModel | many-to-one |
| replacesId | IssuedDocumentModel | many-to-one |
| signatories[].personId | PersonModel | many-to-one |
| createdBy | UserModel | many-to-one |

### NotificationModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| recipientMembershipId | TenantMembershipModel | many-to-one |
| createdBy | UserModel | many-to-one |

### OrganizationIntegrationModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| permissionIds[] | PermissionModel | one-to-many |
| createdBy | UserModel | many-to-one |

### OrganizationUnitTypeModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| allowedParentTypeIds[] | OrganizationUnitTypeModel | one-to-many |
| createdBy | UserModel | many-to-one |

### OrganizationUnitModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| typeId | OrganizationUnitTypeModel | many-to-one |
| parentId | OrganizationUnitModel | many-to-one |
| createdBy | UserModel | many-to-one |

### OrganizationModel

| Field | References | Kind |
| --- | --- | --- |
| parentOrg | OrganizationModel | many-to-one |
| createdBy | UserModel | many-to-one |

### PermissionCategoryModel

| Field | References | Kind |
| --- | --- | --- |
| createdBy | UserModel | many-to-one |

### PermissionModel

| Field | References | Kind |
| --- | --- | --- |
| category | PermissionCategoryModel | many-to-one |
| createdBy | UserModel | many-to-one |

### PersonModel

| Field | References | Kind |
| --- | --- | --- |
| tenantIds[] | OrganizationModel | one-to-many |
| createdBy | UserModel | many-to-one |

### StaffAccessModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| membershipId | TenantMembershipModel | many-to-one |
| organizationUnitId | OrganizationUnitModel | many-to-one |
| group[] | GroupModel | one-to-many |
| addPrms[] | PermissionModel | one-to-many |
| restrictedPrms[] | PermissionModel | one-to-many |
| grantedBy | UserModel | many-to-one |

### StudentModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| personId | PersonModel | many-to-one |
| importBatchId | ImportBatchModel | many-to-one |
| createdBy | UserModel | many-to-one |

### TenantMembershipModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| userId | UserModel | many-to-one |
| studentId | StudentModel | many-to-one |
| createdBy | UserModel | many-to-one |

### UserPositionModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| personId | PersonModel | many-to-one |
| organizationUnitId | OrganizationUnitModel | many-to-one |
| delegated_personnel | UserModel | many-to-one |
| importBatchId | ImportBatchModel | many-to-one |
| assignedBy | UserModel | many-to-one |

### UserModel

| Field | References | Kind |
| --- | --- | --- |
| personId | PersonModel | many-to-one |
| createdBy | UserModel | many-to-one |

### WorkflowDefinitionModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| organizationUnitId | OrganizationUnitModel | many-to-one |
| steps[].orgunitId | OrganizationUnitModel | many-to-one |
| createdBy | UserModel | many-to-one |

### WorkflowInstanceModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| definitionId | WorkflowDefinitionModel | many-to-one |
| requestedBy | UserModel | many-to-one |
| organizationUnitId | OrganizationUnitModel | many-to-one |
| formSubmissionId | FormSubmissionModel | many-to-one |
| reviewContext.campaignId | RegistrationCampaignModel | many-to-one |
| createdBy | UserModel | many-to-one |

### WorkflowTaskModel

| Field | References | Kind |
| --- | --- | --- |
| tenantId | OrganizationModel | many-to-one |
| instanceId | WorkflowInstanceModel | many-to-one |
| orgunitId | OrganizationUnitModel | many-to-one |
| assignedMembershipId | TenantMembershipModel | many-to-one |
| assignedPositionId | UserPositionModel | many-to-one |
| decidedBy | UserModel | many-to-one |
| createdBy | UserModel | many-to-one |

## Reverse Index (Referenced By)

Models that are never referenced by any `ref` field: **ProductModel**.

- **OrganizationModel** — AcademicYearModel.tenantId; AcademicTermModel.tenantId; CourseModel.tenantId; CourseVersionModel.tenantId; CohortModel.tenantId; EnrollmentGroupTypeModel.tenantId; ProgramModel.tenantId; ProgramPathwayVersionModel.tenantId; ProgramPathwayModel.tenantId; PathwayChoiceWindowModel.tenantId; CurriculumVersionModel.tenantId; GradingScaleVersionModel.tenantId; AcademicPolicyVersionModel.tenantId; StudentIdentifierModel.tenantId; StudentEnrollmentGroupModel.tenantId; StudentProgramEnrollmentModel.tenantId; StudentProgramPlacementModel.tenantId; StudentPathwayChoiceModel.tenantId; StudyModeModel.tenantId; ActiveSessionModel.tenantId; AuditLogModel.tenantId; AuditLogModel.targetTenantId; CMSContentModel.tenantId; DelegationModel.tenantId; DocumentRevocationModel.tenantId; LetterHeaderFooterVersionModel.tenantId; FormDefinitionModel.tenantId; FormSubmissionModel.tenantId; RegistrationCampaignModel.tenantId; IPModel.tenantId; ImportBatchModel.tenantId; ImportRowModel.tenantId; ImportTargetModel.tenantId; ImportTemplateModel.tenantId; IssuedDocumentModel.tenantId; NotificationModel.tenantId; OrganizationIntegrationModel.tenantId; OrganizationUnitTypeModel.tenantId; OrganizationUnitModel.tenantId; OrganizationModel.parentOrg; PersonModel.tenantIds[]; StaffAccessModel.tenantId; StudentModel.tenantId; TenantMembershipModel.tenantId; UserPositionModel.tenantId; WorkflowDefinitionModel.tenantId; WorkflowInstanceModel.tenantId; WorkflowTaskModel.tenantId
- **UserModel** — AcademicYearModel.createdBy; AcademicTermModel.createdBy; CourseModel.createdBy; CourseVersionModel.createdBy; AcademicLevelModel.createdBy; CohortModel.createdBy; EnrollmentGroupTypeModel.createdBy; ProgramModel.createdBy; ProgramTypeModel.createdBy; ProgramPathwayVersionModel.createdBy; ProgramPathwayModel.createdBy; PathwayChoiceWindowModel.createdBy; CurriculumVersionModel.createdBy; GradingScaleVersionModel.createdBy; AcademicPolicyVersionModel.createdBy; StudentIdentifierModel.createdBy; StudentEnrollmentGroupModel.createdBy; StudentProgramEnrollmentModel.createdBy; StudentProgramPlacementModel.createdBy; StudentPathwayChoiceModel.createdBy; StudyModeModel.createdBy; PlatformSessionModel.userId; PlatformSessionModel.revokedBy; PlatformSessionModel.createdBy; ActiveSessionModel.userId; ActiveSessionModel.revokedBy; ActiveSessionModel.createdBy; AuditLogModel.actorId; AuditLogModel.actingForId; AuditLogModel.createdBy; CMSContentModel.publishedBy; CMSContentModel.createdBy; DelegationModel.delegator; DelegationModel.delegatee; DelegationModel.revokedBy; DelegationModel.activatedBy; DelegationModel.rejectedBy; DelegationModel.createdBy; DocumentRevocationModel.revokedBy; DocumentRevocationModel.createdBy; LetterHeaderFooterVersionModel.createdBy; FormDefinitionModel.createdBy; FormSubmissionModel.submittedBy; FormSubmissionModel.createdBy; RegistrationCampaignModel.createdBy; GroupModel.createdBy; IPModel.createdBy; ImportBatchModel.importedBy; ImportBatchModel.createdBy; ImportRowModel.createdBy; ImportTargetModel.createdBy; ImportTemplateModel.createdBy; IssuedDocumentModel.requestedBy; IssuedDocumentModel.issuedBy; IssuedDocumentModel.createdBy; NotificationModel.createdBy; OrganizationIntegrationModel.createdBy; OrganizationUnitTypeModel.createdBy; OrganizationUnitModel.createdBy; OrganizationModel.createdBy; PermissionCategoryModel.createdBy; PermissionModel.createdBy; PersonModel.createdBy; StaffAccessModel.grantedBy; StudentModel.createdBy; TenantMembershipModel.userId; TenantMembershipModel.createdBy; UserPositionModel.delegated_personnel; UserPositionModel.assignedBy; UserModel.createdBy; WorkflowDefinitionModel.createdBy; WorkflowInstanceModel.requestedBy; WorkflowInstanceModel.createdBy; WorkflowTaskModel.decidedBy; WorkflowTaskModel.createdBy
- **OrganizationUnitModel** — AcademicYearModel.organizationUnitId; CourseModel.organizationUnitId; ProgramModel.organizationUnitId; PathwayChoiceWindowModel.organizationUnitId; AcademicPolicyVersionModel.organizationUnitId; AcademicPolicyVersionModel.campusIds[]; StudentProgramEnrollmentModel.campusId; DelegationModel.organizationUnitId; LetterHeaderFooterVersionModel.organizationUnitId; RegistrationCampaignModel.organizationUnitId; RegistrationCampaignModel.campusIds[]; RegistrationCampaignModel.windows[].reviewAssignment.groups[].stepAssignments[].approverOrgUnitIds[]; StaffAccessModel.organizationUnitId; UserPositionModel.organizationUnitId; WorkflowDefinitionModel.organizationUnitId; WorkflowDefinitionModel.steps[].orgunitId; WorkflowInstanceModel.organizationUnitId; WorkflowTaskModel.orgunitId
- **ImportBatchModel** — AcademicYearModel.importBatchId; AcademicTermModel.importBatchId; CourseModel.importBatchId; CourseVersionModel.importBatchId; CurriculumVersionModel.importBatchId; GradingScaleVersionModel.importBatchId; AcademicPolicyVersionModel.importBatchId; StudentIdentifierModel.importBatchId; StudentEnrollmentGroupModel.importBatchId; StudentProgramEnrollmentModel.importBatchId; StudentProgramPlacementModel.importBatchId; RegistrationCampaignModel.importBatchId; ImportRowModel.batchId; StudentModel.importBatchId; UserPositionModel.importBatchId
- **StudyModeModel** — AcademicYearModel.studyModeIds[]; CurriculumVersionModel.studyModeIds[]; AcademicPolicyVersionModel.studyModeIds[]; StudentProgramEnrollmentModel.studyModeId; RegistrationCampaignModel.studyModeIds[]
- **AcademicLevelModel** — AcademicYearModel.academicLevelIds[]; CourseVersionModel.academicLevelIds[]; ProgramModel.academicLevels[]; CurriculumVersionModel.academicLevelIds[]; CurriculumVersionModel.requirements[].academicLevelId; AcademicPolicyVersionModel.academicLevelIds[]; RegistrationCampaignModel.academicLevelIds[]
- **ProgramModel** — ProgramPathwayVersionModel.entryProgramId; ProgramPathwayVersionModel.decisionProgramId; ProgramPathwayModel.fromProgramId; ProgramPathwayModel.toProgramId; PathwayChoiceWindowModel.entryProgramId; PathwayChoiceWindowModel.decisionProgramId; PathwayChoiceWindowModel.options[].programId; CurriculumVersionModel.programId; AcademicPolicyVersionModel.programIds[]; StudentProgramEnrollmentModel.programId; StudentProgramPlacementModel.programId; RegistrationCampaignModel.programIds[]
- **CourseVersionModel** — CourseModel.currentVersionId; CourseVersionModel.previousVersionId; CurriculumVersionModel.requirements[].courseVersionId; CurriculumVersionModel.requirements[].prerequisites[].acceptedCourseVersionIds[]
- **CourseModel** — CourseVersionModel.courseId; CurriculumVersionModel.requirements[].prerequisites[].courseId; CurriculumVersionModel.requirements[].corequisiteCourseIds[]
- **ProgramPathwayVersionModel** — ProgramPathwayVersionModel.supersedesVersionId; ProgramPathwayModel.versionId; PathwayChoiceWindowModel.pathwayVersionId; StudentProgramEnrollmentModel.pathwayVersionId
- **ProgramPathwayModel** — PathwayChoiceWindowModel.options[].pathwayId; StudentProgramPlacementModel.pathwayId
- **CohortModel** — PathwayChoiceWindowModel.cohortIds[]; LetterHeaderFooterVersionModel.cohortIds[]; RegistrationCampaignModel.cohortIds[]; StudentProgramEnrollmentModel.cohortId
- **StudentProgramEnrollmentModel** — PathwayChoiceWindowModel.excludedEnrollments[].enrollmentId; PathwayChoiceWindowModel.targetEnrollmentId; StudentProgramEnrollmentModel.previousEnrollmentId; StudentProgramPlacementModel.enrollmentId; StudentPathwayChoiceModel.enrollmentId; RegistrationCampaignModel.targetEnrollmentId; ImportRowModel.result.programEnrollmentId; IssuedDocumentModel.programEnrollmentId
- **StudentModel** — StudentIdentifierModel.studentId; StudentEnrollmentGroupModel.studentId; StudentProgramEnrollmentModel.studentId; TenantMembershipModel.studentId; ImportRowModel.result.studentId; IssuedDocumentModel.studentId
- **CurriculumVersionModel** — CurriculumVersionModel.previousVersionId; StudentProgramEnrollmentModel.curriculumVersionId; StudentProgramPlacementModel.curriculumVersionId
- **AcademicPolicyVersionModel** — AcademicPolicyVersionModel.previousVersionId; StudentProgramEnrollmentModel.academicPolicyVersionId; StudentProgramPlacementModel.academicPolicyVersionId
- **StudentIdentifierModel** — StudentProgramEnrollmentModel.studentIdentifierId; ImportRowModel.result.studentIdentifierId
- **StudentEnrollmentGroupModel** — StudentProgramEnrollmentModel.enrollmentGroupId; ImportRowModel.result.enrollmentGroupId
- **StudentPathwayChoiceModel** — StudentProgramPlacementModel.studentChoiceId
- **StudentProgramPlacementModel** — StudentPathwayChoiceModel.currentPlacementId; ImportRowModel.result.programPlacementId
- **AcademicYearModel** — AcademicTermModel.academicYearId
- **AcademicTermModel** — RegistrationCampaignModel.academicTermId
- **EnrollmentGroupTypeModel** — StudentEnrollmentGroupModel.groupTypeId
- **ProgramTypeModel** — ProgramModel.programType
- **WorkflowDefinitionModel** — PathwayChoiceWindowModel.approvalWorkflowDefinitionId; PathwayChoiceWindowModel.choiceWorkflowDefinitionId; AcademicPolicyVersionModel.creditLoadRules.underloadWorkflowDefinitionId; AcademicPolicyVersionModel.creditLoadRules.overloadWorkflowDefinitionId; RegistrationCampaignModel.windows[].reviewAssignment.workflowDefinitionId; RegistrationCampaignModel.windows[].reviewAssignment.groups[].workflowDefinitionId; RegistrationCampaignModel.approvalWorkflowDefinitionId; WorkflowInstanceModel.definitionId
- **WorkflowInstanceModel** — PathwayChoiceWindowModel.approvalWorkflowInstanceId; CMSContentModel.workflowInstanceId; StudentProgramPlacementModel.workflowInstanceId; StudentPathwayChoiceModel.workflowInstanceId; RegistrationCampaignModel.approvalWorkflowInstanceId; WorkflowTaskModel.instanceId
- **FormDefinitionModel** — PathwayChoiceWindowModel.formDefinitionId; FormDefinitionModel.previousVersionId; FormSubmissionModel.definitionId; RegistrationCampaignModel.windows[].formDefinitionId
- **FormSubmissionModel** — FormSubmissionModel.previousSubmissionId; WorkflowInstanceModel.formSubmissionId
- **GradingScaleVersionModel** — GradingScaleVersionModel.previousVersionId; AcademicPolicyVersionModel.gradingScaleVersionId
- **TenantMembershipModel** — ActiveSessionModel.membershipId; StaffAccessModel.membershipId; NotificationModel.recipientMembershipId; WorkflowTaskModel.assignedMembershipId
- **PermissionModel** — DelegationModel.permissionIds[]; GroupModel.lstOfPrms[]; OrganizationIntegrationModel.permissionIds[]; StaffAccessModel.addPrms[]; StaffAccessModel.restrictedPrms[]
- **PermissionCategoryModel** — PermissionModel.category
- **GroupModel** — StaffAccessModel.group[]
- **PersonModel** — StudentModel.personId; UserPositionModel.personId; UserModel.personId; ImportRowModel.result.personId; IssuedDocumentModel.signatories[].personId
- **UserPositionModel** — DelegationModel.fromPosition; ImportRowModel.result.appointmentId; WorkflowTaskModel.assignedPositionId
- **DelegationModel** — AuditLogModel.delegationId
- **IssuedDocumentModel** — DocumentRevocationModel.documentId; IssuedDocumentModel.replacesId
- **LetterHeaderFooterVersionModel** — IssuedDocumentModel.letterHeaderFooterVersionId
- **ImportTemplateModel** — ImportBatchModel.templateId
- **ImportTargetModel** — ImportTemplateModel.targetId
- **OrganizationUnitTypeModel** — OrganizationUnitTypeModel.allowedParentTypeIds[]; OrganizationUnitModel.typeId
- **RegistrationCampaignModel** — WorkflowInstanceModel.reviewContext.campaignId; RegistrationCampaignModel.previousVersionId
- **PathwayChoiceWindowModel** — StudentPathwayChoiceModel.windowId
- **UserModel** — (self) UserModel.createdBy
- **OrganizationModel** — (self) OrganizationModel.parentOrg

## Notes

- **Tenant scoping**: `tenantId -> OrganizationModel` appears on most tenant-scoped models (academic, registration, workflow, import, session, and document models). Exceptions without a `tenantId` field are ProductModel, AcademicLevelModel, ProgramTypeModel, GroupModel, PermissionCategoryModel, UserModel, and OrganizationModel itself; PersonModel instead uses an array `tenantIds[] -> OrganizationModel`.
- **Audit trail**: `createdBy -> UserModel` is present on nearly every model. Related actor fields also point to UserModel on specific models (e.g. `revokedBy`, `grantedBy`, `assignedBy`, `submittedBy`, `issuedBy`, `requestedBy`, `decidedBy`, `publishedBy`, `delegator`, `delegatee`).
- **Imports**: `importBatchId -> ImportBatchModel` is present on the academic/registration/student records that can be seeded by import (AcademicYear, AcademicTerm, Course, CourseVersion, CurriculumVersion, GradingScaleVersion, AcademicPolicyVersion, StudentIdentifier, StudentEnrollmentGroup, StudentProgramEnrollment, StudentProgramPlacement, RegistrationCampaign, Student, UserPosition). ImportRow links back to its batch via `batchId -> ImportBatchModel` and to created records via the `result.*` refs.
- **Versioning chains**: self-referencing `previousVersionId` / `previousSubmissionId` fields link each revision to its predecessor on CourseVersionModel, CurriculumVersionModel, GradingScaleVersionModel, AcademicPolicyVersionModel, ProgramPathwayVersionModel (`supersedesVersionId`), FormDefinitionModel, FormSubmissionModel, RegistrationCampaignModel, and IssuedDocumentModel (`replacesId`).
- **Single vs array refs**: the "Kind" column follows the field's shape in code — a single ObjectId ref is shown as many-to-one, and an array of refs is shown as one-to-many. Some single refs are unique (e.g. `UserModel.personId`, `StudentModel.personId`) and behave as one-to-one at the data level.
- **Ref-less ObjectIds**: some ObjectId fields deliberately carry no `ref` and are therefore excluded from this map, including StudentPathwayChoiceModel `selectedOptionId` and `rankedPreferences[].optionId` (embedded window options), WorkflowInstanceModel `reviewContext.campaignWindowId` and `reviewContext.reviewGroupId`, WorkflowTaskModel `reviewGroupId` (embedded group ids), and ImportRowModel `result.records[].recordId`.
