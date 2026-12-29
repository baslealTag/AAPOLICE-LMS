# CohortModel

An intake: the group of students admitted together, such as "September 2026 intake".

## Who uses it and when

- **The registrar** creates one for each intake.
- **StudentProgramEnrollment** stores the student's cohort.
- **Campaigns, choice windows and letterheads** use cohorts to choose whom they apply to.

## Example

```js
{ code: "engineering-2026-september", name: { en: "Engineering, September 2026", am: "ኢንጂነሪንግ መስከረም 2026" },
  startDate: "2026-09-01", endDate: "2026-10-15", status: "active" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university. |
| `code` | text (lowercased) |  |  | Short name of the intake. Stored in lowercase. |
| `name` | Amharic + English text | yes |  | Name shown to users. |
| `startDate` | date | yes |  | First day of the intake period. |
| `endDate` | date | yes |  | Last day of the intake period. |
| `status` | `active` \| `inactive` |  | `active` | `inactive` intakes are closed to new students but stay on old records. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Lifecycle

`active` → `inactive` after the intake closes. Never delete one: enrollments refer to it.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `code` | **Unique** | Each cohort code exists once in a university. |
| `tenantId`, `status`, `startDate` | Lookup | Newest active cohorts first. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [PathwayChoiceWindowModel](../PathwayChoiceWindow/README.md) | `cohortIds[]` |
| [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) | `cohortId` |
| [LetterHeaderFooterVersionModel](../LetterHeaderFooterVersion/README.md) | `cohortIds[]` |
| [RegistrationCampaignModel](../RegistrationCampaign/README.md) | `cohortIds[]` |
| [AdmissionApplicationModel](../AdmissionApplication/README.md) | `cohortId` |
| [InitialStudentRegistrationModel](../InitialStudentRegistration/README.md) | `placement.cohortId` |
| [StudentClassGroupModel](../StudentClassGroup/README.md) | `cohortIds[]` |
| [StudentAdvisingAssignmentModel](../StudentAdvisingAssignment/README.md) | `cohortId` |
| [TranscriptFormatVersionModel](../TranscriptFormatVersion/README.md) | `cohortIds[]` |
| [FeeScheduleVersionModel](../FeeScheduleVersion/README.md) | `cohortIds[]` |
| [FinancialPolicyVersionModel](../FinancialPolicyVersion/README.md) | `cohortIds[]` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- A new enrollment should use an active cohort of the same tenant.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
