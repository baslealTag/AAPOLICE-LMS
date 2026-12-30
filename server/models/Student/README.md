# StudentModel

A person's student identity at one university. It is almost empty on purpose: it only connects a Person to everything they do as a student.

## Who uses it and when

- **Initial registration** creates it when a new student is registered; **imports** create it for existing students.
- **Student numbers, enrollments, registrations, results, invoices and requests** all point to it.

## Example

```js
{ tenantId: aastu, personId: abebe, profilePictureAssetId: "/uploads/students/abebe.jpg" }
```
| To find | Look in |
| --- | --- |
| Abebe's name, phone, birth date | Person (`personId`) |
| his student number | StudentIdentifier |
| his program, cohort and status | StudentProgramEnrollment |
| his courses | StudentCourseRegistration |

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university. |
| `personId` | id of [PersonModel](../Person/README.md) |  |  | The human being. |
| `profilePictureAssetId` | text |  |  | Path of the student's photo. Text, not an id. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `financialRevision` | number |  | `0` | Counter raised by every financial posting, so two postings for one student cannot run at the same time. Never edit it. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Lifecycle

No status. Whether someone is an active student depends on their enrollments. A graduate who returns for a master's keeps the same Student and gets a new enrollment.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `personId` | **Unique** | One Student per person per university, however many programs they take. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `personId` | [PersonModel](../Person/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [StudentIdentifierModel](../StudentIdentifier/README.md) | `studentId` |
| [StudentEnrollmentGroupModel](../StudentEnrollmentGroup/README.md) | `studentId` |
| [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) | `studentId` |
| [ImportRowModel](../ImportRow/README.md) | `result.studentId` |
| [IssuedDocumentModel](../IssuedDocument/README.md) | `studentId` |
| [TenantMembershipModel](../TenantMembership/README.md) | `studentId` |
| [InitialStudentRegistrationModel](../InitialStudentRegistration/README.md) | `result.studentId` |
| [StudentTermRegistrationModel](../StudentTermRegistration/README.md) | `studentId` |
| [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) | `studentId` |
| [AttendanceRecordModel](../AttendanceRecord/README.md) | `studentId` |
| [StudentAssessmentAssignmentModel](../StudentAssessmentAssignment/README.md) | `studentId` |
| [AssessmentAttemptModel](../AssessmentAttempt/README.md) | `studentId` |
| [StudentAssessmentResponseModel](../StudentAssessmentResponse/README.md) | `studentId` |
| [AssessmentResultModel](../AssessmentResult/README.md) | `studentId` |
| [CourseResultModel](../CourseResult/README.md) | `studentId` |
| [GradeReportSubmissionModel](../GradeReportSubmission/README.md) | `entries[].studentId` |
| [GradeChangeRequestModel](../GradeChangeRequest/README.md) | `studentId` |
| [StudentHoldModel](../StudentHold/README.md) | `studentId` |
| [AcademicCreditRecognitionModel](../AcademicCreditRecognition/README.md) | `studentId` |
| [StudentAcademicStandingModel](../StudentAcademicStanding/README.md) | `studentId` |
| [DisciplinaryCaseModel](../DisciplinaryCase/README.md) | `studentId` |
| [ReadmissionRequestModel](../ReadmissionRequest/README.md) | `studentId` |
| [GraduationApplicationModel](../GraduationApplication/README.md) | `studentId` |
| [DocumentIssuanceRequestModel](../DocumentIssuanceRequest/README.md) | `studentId` |
| [StudentInvoiceModel](../StudentInvoice/README.md) | `studentId` |
| [PaymentModel](../Payment/README.md) | `studentId` |
| [StudentAccountTransactionModel](../StudentAccountTransaction/README.md) | `studentId` |
| [HousingApplicationModel](../HousingApplication/README.md) | `studentId` |
| [HousingApplicationModel](../HousingApplication/README.md) | `preferredRoommateIds[]` |
| [HousingAllocationModel](../HousingAllocation/README.md) | `studentId` |
| [StudentServiceRequestModel](../StudentServiceRequest/README.md) | `studentId` |
| [FinancialPolicyChangeRequestModel](../FinancialPolicyChangeRequest/README.md) | `studentId` |
| [StudentCostSharingAccountModel](../StudentCostSharingAccount/README.md) | `studentId` |
| [StudentServiceChoiceModel](../StudentServiceChoice/README.md) | `studentId` |
| [StudentServiceCostModel](../StudentServiceCost/README.md) | `studentId` |
| [StudentAllowancePaymentModel](../StudentAllowancePayment/README.md) | `studentId` |
| [CertificateDecisionModel](../CertificateDecision/README.md) | `studentId` |
| [StudentSponsorshipModel](../StudentSponsorship/README.md) | `studentId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Before creating one, look for an existing Student with the same `tenantId` and `personId`.
- The Person's `tenantIds` must include this university.

## See also

- [Batch 14 financial policies and cost sharing](../designs/BATCH_14_FINANCIAL_POLICIES_AND_COST_SHARING.md)
- [Fields that might confuse you](CONFUSING_FIELDS.md)
