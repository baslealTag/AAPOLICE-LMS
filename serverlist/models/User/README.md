# UserModel

**Purpose:** A login account for a person: password, status and security counters.

## Example

Abebe's User has `personId` → Abebe. Memberships and sessions point to the User; `createdBy` fields everywhere point to Users.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `personId` | PersonModel |

Standard links: `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| PlatformSessionModel | `userId` |
| PlatformSessionModel | `revokedBy` |
| ActiveSessionModel | `userId` |
| ActiveSessionModel | `revokedBy` |
| AuditLogModel | `actorId` |
| AuditLogModel | `actingForId` |
| CMSContentModel | `publishedBy` |
| DelegationModel | `delegator` |
| DelegationModel | `delegatee` |
| DelegationModel | `revokedBy` |
| DelegationModel | `activatedBy` |
| DelegationModel | `rejectedBy` |
| DocumentRevocationModel | `revokedBy` |
| FormSubmissionModel | `submittedBy` |
| ImportBatchModel | `importedBy` |
| IssuedDocumentModel | `requestedBy` |
| IssuedDocumentModel | `issuedBy` |
| StaffAccessModel | `grantedBy` |
| TenantMembershipModel | `userId` |
| UserPositionModel | `userID` |
| UserPositionModel | `delegated_personnel` |
| UserPositionModel | `assignedBy` |
| WorkflowInstanceModel | `requestedBy` |
| WorkflowTaskModel | `decidedBy` |
| AdmissionApplicationModel | `applicantUserId` |
| AdmissionApplicationModel | `submittedOnBehalfBy` |
| AdmissionApplicationModel | `decision.decidedBy` |
| InitialStudentRegistrationModel | `userId` |
| InitialStudentRegistrationModel | `identityVerification.verifiedBy` |
| InitialStudentRegistrationModel | `steps[].completedBy` |
| InitialStudentRegistrationModel | `finalization.finalizedBy` |
| RegistrationExceptionRequestModel | `requestedBy` |
| RegistrationExceptionRequestModel | `cancelledBy` |
| TeachingAssignmentModel | `userId` |
| TeachingAssignmentModel | `assignedBy` |
| StudentAdvisingAssignmentModel | `advisorUserId` |
| StudentAdvisingAssignmentModel | `assignedBy` |
| StudentTermRegistrationModel | `finalization.finalizedBy` |
| CourseSelectionRequestModel | `application.appliedBy` |
| ClassSessionModel | `attendance.takenBy` |
| AttendanceRecordModel | `excuse.approvedBy` |
| AttendanceRecordModel | `recordedBy` |
| AttendanceRecordModel | `corrections[].changedBy` |
| CourseTeachingPlanModel | `publishedBy` |
| CourseLearningMaterialModel | `publishedBy` |
| AssessmentVersionModel | `publishedBy` |
| StudentAssessmentAssignmentModel | `overrides.approvedBy` |
| StudentAssessmentAssignmentModel | `assignedBy` |
| AssessmentAttemptModel | `voidedBy` |
| AssessmentGradingRecordModel | `gradedBy` |
| AssessmentResultModel | `finalizedBy` |
| CourseResultModel | `approvedBy` |
| TenantConnectionModel | `requestedBy` |
| TenantConnectionModel | `approvedByTarget` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
