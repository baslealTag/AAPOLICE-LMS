# StudentProgramEnrollmentModel

One admission of a student to one program. It fixes the student's curriculum, academic rules, campus, intake and study mode, and carries their status in that program. It is the centre of the academic record.

## Who uses it and when

- **Initial registration** creates it; the **registrar** changes its status.
- **Term registrations, placements, standing, credit recognition and graduation** belong to it.

## Example

```js
{ studentId: abebeStudent, enrollmentNumber: "ENR-2026-0456", programId: engineering, studentIdentifierId: ets0123,
  curriculumVersionId: engineering2026, academicPolicyVersionId: ugPolicyV3, campusId: mainCampus,
  cohortId: intake2026, studyModeId: regular, admissionDate: "2026-09-11", status: "active" }
```
If Abebe later moves from common Engineering to Mechanical, this record stays the same. A StudentProgramPlacement records the move.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university. |
| `studentId` | id of [StudentModel](../Student/README.md) |  |  | The student. |
| `studentIdentifierId` | id of [StudentIdentifierModel](../StudentIdentifier/README.md) |  |  | Student number used for this program. |
| `enrollmentGroupId` | id of [StudentEnrollmentGroupModel](../StudentEnrollmentGroup/README.md) |  |  | Link to related enrollments, such as a dual degree. Usually empty. |
| `enrollmentNumber` | text |  |  | Number of this admission. |
| `programId` | id of [ProgramModel](../Program/README.md) |  |  | Program the student was **admitted** to. |
| `curriculumVersionId` | id of [CurriculumVersionModel](../CurriculumVersion/README.md) |  |  | Curriculum at admission. |
| `academicPolicyVersionId` | id of [AcademicPolicyVersionModel](../AcademicPolicyVersion/README.md) |  |  | Academic rules at admission. |
| `financialPolicyCode` | text (lowercased) |  |  | Family code of the [financial policy](../FinancialPolicyVersion/README.md) the student began with. Empty = found by scope. Do not edit it after the first term; add a change instead. |
| `financialPolicyChanges[]` | list of objects, see below |  |  | Moves to another fee program, such as from cost sharing to normal payment. The last approved one that has started is in force. |
| `pathwayVersionId` | id of [ProgramPathwayVersionModel](../ProgramPathwayVersion/README.md) |  |  | Rules for the first program choice, as known at admission. Kept for history. |
| `campusId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Campus. |
| `admissionDate` | date |  |  | Date of admission to this program. |
| `expectedFinishDate` | date |  |  | Planned end of studies. |
| `cohortId` | id of [CohortModel](../Cohort/README.md) |  |  | Intake. |
| `studyModeId` | id of [StudyModeModel](../StudyMode/README.md) |  |  | Study mode. |
| `status` | `admitted` \| `active` \| `on_leave` \| `suspended` \| `withdrawn` \| `completed` \| `cancelled` \| `transferred` |  | `admitted` | See Lifecycle. |
| `completionDate` | date |  |  | When all requirements were completed. |
| `endDate` | date |  |  | When the enrollment ended, for any reason. |
| `previousEnrollmentId` | id of [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |  |  | Earlier enrollment this one follows, for example after readmission. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `financialPolicyChanges[]`

Moves to another fee program. Each one starts with a term, never inside one.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `fromPolicyCode` | text (lowercased) |  |  | Policy family before the change. Given by the system. |
| `toPolicyCode` | text (lowercased) | yes |  | Policy family after the change. |
| `academicTermId` | id of [AcademicTermModel](../AcademicTerm/README.md) | yes |  | First term under the new policy. |
| `effectiveFrom` | date | yes |  | First day of that term. Given by the system. |
| `reason` | text |  |  | Why the student wants it. |
| `openDebt` | `keep_as_debt` \| `pay_first` |  |  | What happens to the old cost-sharing debt. Copied from the policy being left when the change is approved. |
| `status` | `submitted` \| `approved` \| `rejected` \| `cancelled` |  | `submitted` | Only `approved` counts. |
| `requestedAt` | date |  | now | When it was asked for. |
| `requestedBy` | id of [UserModel](../User/README.md) |  |  | Who entered it. |
| `decidedAt` | date |  |  | When it was approved, rejected or cancelled. |
| `decidedBy` | id of [UserModel](../User/README.md) |  |  | Who did that. |
| `decisionNote` | text |  |  | Remark or reason. |

## Lifecycle

| Status | Meaning |
| --- | --- |
| `admitted` | Enrolled, studies not started |
| `active` | Studying |
| `on_leave` | Approved break |
| `suspended` | Not allowed to study for now |
| `withdrawn` | Left |
| `completed` | Finished the program |
| `cancelled` | Admission cancelled |
| `transferred` | Moved elsewhere |

The usual path is `admitted` → `active` → `completed`. `on_leave` and `suspended` can go back to `active`. For the final states fill `endDate`, and for `completed` also `completionDate`. Every change should be written to AuditLog.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `enrollmentNumber` | **Unique** | Each enrollment number exists once. It is effectively **required**: without it, only the first enrollment in a university can be saved. |
| `tenantId`, `studentId`, `status` | Lookup | A student's enrollments. |
| `tenantId`, `studentIdentifierId`, `status` | Lookup | Enrollments using a student number. |
| `tenantId`, `enrollmentGroupId`, `status` | Lookup | Enrollments in a linked arrangement. |
| `tenantId`, `programId`, `curriculumVersionId`, `status` | Lookup | Students of a program on a curriculum. |
| `tenantId`, `academicPolicyVersionId`, `status` | Lookup | Students under a policy version. |
| `tenantId`, `pathwayVersionId`, `status` | Lookup | Students admitted under a pathway version. |
| `tenantId`, `campusId`, `cohortId` | Lookup | Students of an intake on a campus. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `studentId` | [StudentModel](../Student/README.md) |
| `studentIdentifierId` | [StudentIdentifierModel](../StudentIdentifier/README.md) |
| `enrollmentGroupId` | [StudentEnrollmentGroupModel](../StudentEnrollmentGroup/README.md) |
| `programId` | [ProgramModel](../Program/README.md) |
| `curriculumVersionId` | [CurriculumVersionModel](../CurriculumVersion/README.md) |
| `academicPolicyVersionId` | [AcademicPolicyVersionModel](../AcademicPolicyVersion/README.md) |
| `pathwayVersionId` | [ProgramPathwayVersionModel](../ProgramPathwayVersion/README.md) |
| `campusId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `cohortId` | [CohortModel](../Cohort/README.md) |
| `studyModeId` | [StudyModeModel](../StudyMode/README.md) |
| `financialPolicyChanges[].academicTermId` | [AcademicTermModel](../AcademicTerm/README.md) |
| `financialPolicyChanges[].requestedBy` | [UserModel](../User/README.md) |
| `financialPolicyChanges[].decidedBy` | [UserModel](../User/README.md) |
| `previousEnrollmentId` | [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [PathwayChoiceWindowModel](../PathwayChoiceWindow/README.md) | `excludedEnrollments[].enrollmentId` |
| [PathwayChoiceWindowModel](../PathwayChoiceWindow/README.md) | `targetEnrollmentId` |
| [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) | `previousEnrollmentId` |
| [StudentProgramPlacementModel](../StudentProgramPlacement/README.md) | `enrollmentId` |
| [StudentPathwayChoiceModel](../StudentPathwayChoice/README.md) | `enrollmentId` |
| [RegistrationCampaignModel](../RegistrationCampaign/README.md) | `targetEnrollmentId` |
| [ImportRowModel](../ImportRow/README.md) | `result.programEnrollmentId` |
| [IssuedDocumentModel](../IssuedDocument/README.md) | `programEnrollmentId` |
| [InitialStudentRegistrationModel](../InitialStudentRegistration/README.md) | `result.enrollmentId` |
| [RegistrationExceptionRequestModel](../RegistrationExceptionRequest/README.md) | `targetEnrollmentId` |
| [StudentAdvisingAssignmentModel](../StudentAdvisingAssignment/README.md) | `enrollmentId` |
| [StudentTermRegistrationModel](../StudentTermRegistration/README.md) | `enrollmentId` |
| [CourseSelectionRequestModel](../CourseSelectionRequest/README.md) | `enrollmentId` |
| [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) | `creditApplications[].enrollmentId` |
| [CourseResultModel](../CourseResult/README.md) | `creditApplications[].enrollmentId` |
| [StudentHoldModel](../StudentHold/README.md) | `enrollmentId` |
| [AcademicCreditRecognitionModel](../AcademicCreditRecognition/README.md) | `enrollmentId` |
| [AcademicCreditRecognitionModel](../AcademicCreditRecognition/README.md) | `sourceEnrollmentId` |
| [StudentAcademicStandingModel](../StudentAcademicStanding/README.md) | `enrollmentId` |
| [GraduationApplicationModel](../GraduationApplication/README.md) | `enrollmentId` |
| [DocumentIssuanceRequestModel](../DocumentIssuanceRequest/README.md) | `enrollmentId` |
| [StudentInvoiceModel](../StudentInvoice/README.md) | `enrollmentId` |
| [StudentAccountTransactionModel](../StudentAccountTransaction/README.md) | `enrollmentId` |
| [HousingApplicationModel](../HousingApplication/README.md) | `enrollmentId` |
| [StudentServiceRequestModel](../StudentServiceRequest/README.md) | `enrollmentId` |
| [StudentCostSharingAccountModel](../StudentCostSharingAccount/README.md) | `enrollmentId` |
| [StudentServiceChoiceModel](../StudentServiceChoice/README.md) | `enrollmentId` |
| [StudentServiceCostModel](../StudentServiceCost/README.md) | `enrollmentId` |
| [StudentAllowancePaymentModel](../StudentAllowancePayment/README.md) | `enrollmentId` |
| [CertificateDecisionModel](../CertificateDecision/README.md) | `enrollmentId` |
| [StudentSponsorshipModel](../StudentSponsorship/README.md) | `enrollmentId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Always set `enrollmentNumber`.
- Change the fee program only through `financialPolicyChanges`, from a term that is not charged yet.
- The curriculum must belong to `programId`.
- Nothing stops two active enrollments in the same program; check for accidental duplicates.

## See also

- [Batch 14 financial policies and cost sharing](../designs/BATCH_14_FINANCIAL_POLICIES_AND_COST_SHARING.md)
- [Fields that might confuse you](CONFUSING_FIELDS.md)
