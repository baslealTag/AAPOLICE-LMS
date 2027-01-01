# UserModel

A login account. It holds the password hash and security counters for one Person. It does not hold the person's name, email or university; those live on Person and TenantMembership.

## Who uses it and when

- **Login code** checks the password, status and lockout here.
- **Almost every model** points here from `createdBy`, `approvedBy` and similar fields to say who did something.
- **Super admins** are marked here.

## Example

```js
{ personId: abebe, passwordHash: "$2b$12$…", status: "active", isSuperAdmin: "no",
  hasChangedPwd: "yes", failedLoginAttempts: 0, securityVersion: 3 }
```
To show "Approved by Abebe Kebede" go `User → personId → Person.name`.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `personId` | id of [PersonModel](../Person/README.md) |  |  | The human who owns this account. |
| `passwordHash` | text (hidden from queries by default) |  |  | Hash of the password, never the password itself. |
| `status` | `active` \| `inactive` |  | `active` | `inactive` blocks login everywhere, in all tenants. |
| `isSuperAdmin` | `yes` \| `no` |  | `no` | `yes` marks a platform-wide administrator across all tenants. |
| `hasChangedPwd` | `yes` \| `no` |  | `no` | Whether the person has ever replaced the first password they were given. |
| `failedLoginAttempts` | number |  | `0` | Wrong passwords in a row. Login code resets it to 0 after a success. |
| `lockoutUntil` | date |  |  | Login is refused until this time after too many wrong passwords. |
| `lastLoginAt` | date |  |  | Last successful login. |
| `passwordChangedAt` | date |  |  | When the password last changed. |
| `securityVersion` | number |  | `0` | Counter copied into each session. Raising it makes older sessions invalid. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Lifecycle

`active` ↔ `inactive`. A person who leaves one university should lose the TenantMembership, not the User, because the account may still be used elsewhere.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `personId` | **Unique** | Across the whole database, no two records may have the same `personId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `personId` | [PersonModel](../Person/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by** 99 models. Most use the standard `createdBy` field. Other links:

| Model | Field |
| --- | --- |
| [PlatformSessionModel](../PlatformSession/README.md) | `userId`, `revokedBy` |
| [ActiveSessionModel](../ActiveSession/README.md) | `userId`, `revokedBy` |
| [AuditLogModel](../Audit/README.md) | `actorId`, `actingForId` |
| [CMSContentModel](../CMSContent/README.md) | `publishedBy` |
| [DelegationModel](../Delegation/README.md) | `delegator`, `delegatee`, `revokedBy`, `activatedBy`, `rejectedBy` |
| [DocumentRevocationModel](../DocumentRevocation/README.md) | `revokedBy` |
| [FormSubmissionModel](../FormSubmission/README.md) | `submittedBy` |
| [ImportBatchModel](../ImportBatch/README.md) | `importedBy` |
| [IssuedDocumentModel](../IssuedDocument/README.md) | `requestedBy`, `issuedBy` |
| [StaffAccessModel](../StaffAccess/README.md) | `grantedBy` |
| [TenantMembershipModel](../TenantMembership/README.md) | `userId` |
| [UserPositionModel](../UserPosition/README.md) | `userID`, `delegated_personnel`, `assignedBy` |
| [WorkflowInstanceModel](../WorkflowInstance/README.md) | `requestedBy` |
| [WorkflowTaskModel](../WorkflowTask/README.md) | `decidedBy` |
| [AdmissionApplicationModel](../AdmissionApplication/README.md) | `applicantUserId`, `submittedOnBehalfBy`, `decision.decidedBy` |
| [InitialStudentRegistrationModel](../InitialStudentRegistration/README.md) | `userId`, `identityVerification.verifiedBy`, `steps[].completedBy`, `finalization.finalizedBy` |
| [RegistrationExceptionRequestModel](../RegistrationExceptionRequest/README.md) | `requestedBy`, `cancelledBy` |
| [TeachingAssignmentModel](../TeachingAssignment/README.md) | `userId`, `assignedBy` |
| [StudentAdvisingAssignmentModel](../StudentAdvisingAssignment/README.md) | `advisorUserId`, `assignedBy` |
| [StudentTermRegistrationModel](../StudentTermRegistration/README.md) | `finalization.finalizedBy` |
| [CourseSelectionRequestModel](../CourseSelectionRequest/README.md) | `application.appliedBy` |
| [ClassSessionModel](../ClassSession/README.md) | `attendance.takenBy` |
| [AttendanceRecordModel](../AttendanceRecord/README.md) | `excuse.approvedBy`, `recordedBy`, `corrections[].changedBy` |
| [CourseTeachingPlanModel](../CourseTeachingPlan/README.md) | `publishedBy` |
| [CourseLearningMaterialModel](../CourseLearningMaterial/README.md) | `publishedBy` |
| [AssessmentVersionModel](../AssessmentVersion/README.md) | `publishedBy` |
| [StudentAssessmentAssignmentModel](../StudentAssessmentAssignment/README.md) | `overrides.approvedBy`, `assignedBy` |
| [AssessmentAttemptModel](../AssessmentAttempt/README.md) | `voidedBy` |
| [AssessmentGradingRecordModel](../AssessmentGradingRecord/README.md) | `gradedBy` |
| [AssessmentResultModel](../AssessmentResult/README.md) | `finalizedBy` |
| [CourseResultModel](../CourseResult/README.md) | `approvedBy` |
| [GradeReportSubmissionModel](../GradeReportSubmission/README.md) | `submittedBy`, `application.appliedBy` |
| [GradeChangeRequestModel](../GradeChangeRequest/README.md) | `requestedBy`, `decision.decidedBy`, `application.appliedBy` |
| [StudentHoldModel](../StudentHold/README.md) | `placedBy`, `waivers[].grantedBy`, `release.releasedBy` |
| [AcademicCreditRecognitionModel](../AcademicCreditRecognition/README.md) | `approvedBy`, `revokedBy` |
| [StudentAcademicStandingModel](../StudentAcademicStanding/README.md) | `decision.decidedBy` |
| [DisciplinaryCaseModel](../DisciplinaryCase/README.md) | `reportedBy`, `decision.decidedBy`, `appeal.decidedBy`, `appeal.previousDecision.decidedBy`, `communityServiceProgress.confirmedBy` |
| [ReadmissionRequestModel](../ReadmissionRequest/README.md) | `decision.decidedBy`, `requestedBy` |
| [GraduationApplicationModel](../GraduationApplication/README.md) | `clearances[].clearedBy`, `decision.decidedBy`, `conferral.conferredBy` |
| [DocumentIssuanceRequestModel](../DocumentIssuanceRequest/README.md) | `requestedBy`, `delivery.deliveredBy`, `cancelledBy` |
| [IssuedDocumentRenderModel](../IssuedDocumentRender/README.md) | `renderedBy` |
| [StudentInvoiceModel](../StudentInvoice/README.md) | `discounts[].approvedBy`, `issuedBy`, `voidedBy` |
| [PaymentModel](../Payment/README.md) | `allocations[].allocatedBy`, `verification.verifiedBy`, `reversedBy` |
| [StudentAccountTransactionModel](../StudentAccountTransaction/README.md) | `postedBy` |
| [HousingApplicationModel](../HousingApplication/README.md) | `decidedBy` |
| [HousingAllocationModel](../HousingAllocation/README.md) | `allocatedBy`, `checkIn.recordedBy`, `checkOut.recordedBy`, `endedBy` |
| [StudentServiceRequestModel](../StudentServiceRequest/README.md) | `messages[].sentBy`, `resolution.resolvedBy` |
| [TenantConnectionModel](../TenantConnection/README.md) | `requestedBy`, `approvedByTarget` |
| [StudentTermRegistrationModel](../StudentTermRegistration/README.md) | `financialCheck.waivedBy` |
| [FinancialPolicyVersionModel](../FinancialPolicyVersion/README.md) | `publishedBy` |
| [FinancialPolicyChangeRequestModel](../FinancialPolicyChangeRequest/README.md) | `requestedBy`, `decidedBy` |
| [StudentCostSharingAccountModel](../StudentCostSharingAccount/README.md) | `agreement.decidedBy` |
| [StudentServiceChoiceModel](../StudentServiceChoice/README.md) | `decidedBy` |
| [StudentServiceCostModel](../StudentServiceCost/README.md) | `postedBy` |
| [StudentServiceCostModel](../StudentServiceCost/README.md) | `reversedBy` |
| [StudentAllowancePaymentModel](../StudentAllowancePayment/README.md) | `approvedBy` |
| [CertificateDecisionModel](../CertificateDecision/README.md) | `decidedBy` |
| [StudentSponsorshipModel](../StudentSponsorship/README.md) | `decidedBy` |
| [StudentSponsorshipModel](../StudentSponsorship/README.md) | `endedBy` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Hash the password before saving; the schema does not do it.
- Never return a User to a tenant screen without checking that its membership belongs to that tenant.
- Granting or removing `isSuperAdmin` must be audited and should end existing sessions. A super admin should not also carry StaffAccess permissions.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
