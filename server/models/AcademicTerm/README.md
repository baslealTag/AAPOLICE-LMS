# AcademicTermModel

One teaching term (semester) inside an academic year, with its dates and calendar events such as registration week and exams.

## Who uses it and when

- **The registrar** sets up terms and events.
- **Course offerings, class groups, term registrations and results** all belong to a term.
- **Students and staff** see the events in their calendar.

## Example

```js
{ academicYearId: ay2026, code: "ay2026-2027-t1", isRegular: "yes", regularTermNumber: 1,
  startDate: "2026-09-11", endDate: "2027-02-01",
  events: [ { name: { en: "Registration", am: "ምዝገባ" }, hasDateRange: "yes", startDate: "2026-09-11", endDate: "2026-09-15" },
            { name: { en: "Meskel holiday", am: "መስቀል" }, hasDateRange: "no", date: "2026-09-27" } ] }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `academicYearId` | id of [AcademicYearModel](../AcademicYear/README.md) | yes |  | The year it belongs to. |
| `code` | text (lowercased) | yes |  | Short name of the term. Stored in lowercase. |
| `name` | Amharic + English text | yes |  | Name shown to users. |
| `description` | Amharic + English text |  |  | Optional notes. |
| `isRegular` | `yes` \| `no` |  | `yes` | `yes` for normal semesters, `no` for extra terms such as summer. |
| `regularTermNumber` | number |  |  | 1, 2, 3 for regular terms. Empty for extra terms. |
| `startDate` | date |  |  | First day of the term. |
| `endDate` | date |  |  | The day **after** the last day. |
| `events[]` | list of objects, see below |  |  | Calendar entries inside the term. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `events[]`

Calendar entries inside the term.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `name` | Amharic + English text | yes |  | Name of the event. |
| `description` | Amharic + English text |  |  | Optional details. |
| `hasDateRange` | `yes` \| `no` |  | `no` | `no` = one day, `yes` = several days. |
| `date` | date |  |  | The day, when `hasDateRange` is `no`. |
| `startDate` | date |  |  | First day, when `hasDateRange` is `yes`. |
| `endDate` | date |  |  | Last day, included, when `hasDateRange` is `yes`. |

## Lifecycle

No status. Past, current or future comes from the dates.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `academicYearId`, `code` | **Unique** | A term code is used once per year. |
| `tenantId`, `academicYearId`, `regularTermNumber` | **Unique**, only when `isRegular` is `yes` and `regularTermNumber` is set | Only one "term 1" and one "term 2" per year. Extra terms are not limited. |
| `tenantId`, `academicYearId`, `startDate`, `code` | Lookup | Terms of a year in date order. |
| `tenantId`, `startDate` | Lookup | All terms, newest first. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `academicYearId` | [AcademicYearModel](../AcademicYear/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [RegistrationCampaignModel](../RegistrationCampaign/README.md) | `academicTermId` |
| [IssuedDocumentModel](../IssuedDocument/README.md) | `academicTermId` |
| [IssuedDocumentModel](../IssuedDocument/README.md) | `transcript.terms[].academicTermId` |
| [StudentClassGroupModel](../StudentClassGroup/README.md) | `academicTermId` |
| [CourseOfferingModel](../CourseOffering/README.md) | `academicTermId` |
| [StudentAdvisingAssignmentModel](../StudentAdvisingAssignment/README.md) | `academicTermId` |
| [StudentTermRegistrationModel](../StudentTermRegistration/README.md) | `academicTermId` |
| [CourseSelectionRequestModel](../CourseSelectionRequest/README.md) | `academicTermId` |
| [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) | `academicTermId` |
| [TimetableEntryModel](../TimetableEntry/README.md) | `academicTermId` |
| [ClassSessionModel](../ClassSession/README.md) | `academicTermId` |
| [ELearningCourseModel](../ELearningCourse/README.md) | `academicTermId` |
| [CourseResultModel](../CourseResult/README.md) | `academicTermId` |
| [GradeReportSubmissionModel](../GradeReportSubmission/README.md) | `academicTermId` |
| [GradeChangeRequestModel](../GradeChangeRequest/README.md) | `academicTermId` |
| [AcademicCreditRecognitionModel](../AcademicCreditRecognition/README.md) | `effectiveTermId` |
| [StudentAcademicStandingModel](../StudentAcademicStanding/README.md) | `academicTermId` |
| [DisciplinaryCaseModel](../DisciplinaryCase/README.md) | `decision.termId`, `appeal.previousDecision.termId` |
| [ReadmissionRequestModel](../ReadmissionRequest/README.md) | `returnTermId` |
| [GraduationApplicationModel](../GraduationApplication/README.md) | `graduationTermId` |
| [DocumentIssuanceRequestModel](../DocumentIssuanceRequest/README.md) | `academicTermId` |
| [StudentInvoiceModel](../StudentInvoice/README.md) | `academicTermId` |
| [StudentAccountTransactionModel](../StudentAccountTransaction/README.md) | `academicTermId` |
| [HousingApplicationModel](../HousingApplication/README.md) | `academicTermId` |
| [HousingAllocationModel](../HousingAllocation/README.md) | `academicTermId` |
| [FinancialPolicyChangeRequestModel](../FinancialPolicyChangeRequest/README.md) | `academicTermId` |
| [StudentServiceCostModel](../StudentServiceCost/README.md) | `academicTermId` |
| [StudentSponsorshipModel](../StudentSponsorship/README.md) | `academicTermIds[]` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Term dates must lie inside the year, and terms should not overlap.
- `regularTermNumber` must be between 1 and the year's `regularTermCount`.
- An event must use either `date` or the start and end pair, never both.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 01 academic foundation](../designs/BATCH_01_ACADEMIC_FOUNDATION.md)
- [Batch 01 controller contracts](../designs/BATCH_01_CONTROLLER_CONTRACTS.md)
