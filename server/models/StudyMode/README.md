# StudyModeModel

How students attend: regular, extension, evening, weekend, distance.

## Who uses it and when

- **Tenant admin** maintains the list.
- **Enrollments, curricula, policies, academic years and campaigns** use it to say whom they are for.

## Example

```js
{ code: "evening", name: { en: "Evening", am: "የማታ" }, status: "active" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `code` | text (lowercased) | yes |  | Short name that stays the same, such as `regular` or `evening`. Stored in lowercase. |
| `name` | Amharic + English text | yes |  | Name of the mode. |
| `description` | Amharic + English text |  |  | Optional explanation. |
| `status` | `active` \| `inactive` |  | `active` | `inactive` modes are not offered for new students. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Lifecycle

`active` ↔ `inactive`. Keep modes that enrollments use.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `code` | **Unique** | Each code exists once in a university. |
| `tenantId`, `status`, `name.en` | Lookup | Active modes in name order. |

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
| [AcademicYearModel](../AcademicYear/README.md) | `studyModeIds[]` |
| [CurriculumVersionModel](../CurriculumVersion/README.md) | `studyModeIds[]` |
| [AcademicPolicyVersionModel](../AcademicPolicyVersion/README.md) | `studyModeIds[]` |
| [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) | `studyModeId` |
| [RegistrationCampaignModel](../RegistrationCampaign/README.md) | `studyModeIds[]` |
| [AdmissionApplicationModel](../AdmissionApplication/README.md) | `choices[].studyModeId` |
| [InitialStudentRegistrationModel](../InitialStudentRegistration/README.md) | `placement.studyModeId` |
| [StudentClassGroupModel](../StudentClassGroup/README.md) | `studyModeId` |
| [CourseOfferingModel](../CourseOffering/README.md) | `studyModeId` |
| [FeeScheduleVersionModel](../FeeScheduleVersion/README.md) | `studyModeIds[]` |
| [FinancialPolicyVersionModel](../FinancialPolicyVersion/README.md) | `studyModeIds[]` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Only `code` is protected against duplicates. Check for two modes with the same name in the controller.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
