# AcademicLevelModel

The broad level of study: TVET, undergraduate, postgraduate, PhD. One list shared by every university on the platform.

## Who uses it and when

- **Super admin** maintains the short list.
- **Programs, curricula, policies and campaigns** use it to say which level they are for.

## Example

```js
{ levelCode: "UG", levelNumber: 2, name: { en: "Undergraduate", am: "የመጀመሪያ ዲግሪ" } }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `name` | Amharic + English text | yes |  | Name of the level. |
| `description` | Amharic + English text |  |  | Optional explanation. |
| `levelCode` | text (uppercased) | yes |  | Short code used by programs and imports. Stored in capitals. |
| `levelNumber` | number (min 1) | yes |  | Order of the levels, lowest first. |
| `createdBy` | id of [UserModel](../User/README.md) | yes |  | The user account that created the record. |

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `levelCode` | **Unique** | Each code exists once on the platform. |
| `levelNumber` | **Unique** | Each number is used once on the platform. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [AcademicYearModel](../AcademicYear/README.md) | `academicLevelIds[]` |
| [CourseVersionModel](../CourseVersion/README.md) | `academicLevelIds[]` |
| [ProgramModel](../Program/README.md) | `academicLevels[]` |
| [CurriculumVersionModel](../CurriculumVersion/README.md) | `academicLevelIds[]` |
| [CurriculumVersionModel](../CurriculumVersion/README.md) | `requirements[].academicLevelId` |
| [AcademicPolicyVersionModel](../AcademicPolicyVersion/README.md) | `academicLevelIds[]` |
| [RegistrationCampaignModel](../RegistrationCampaign/README.md) | `academicLevelIds[]` |
| [AdmissionApplicationModel](../AdmissionApplication/README.md) | `choices[].academicLevelId` |
| [InitialStudentRegistrationModel](../InitialStudentRegistration/README.md) | `placement.academicLevelId` |
| [StudentClassGroupModel](../StudentClassGroup/README.md) | `academicLevelId` |
| [GraduationApplicationModel](../GraduationApplication/README.md) | `academicLevelId` |
| [TranscriptFormatVersionModel](../TranscriptFormatVersion/README.md) | `academicLevelIds[]` |
| [FeeScheduleVersionModel](../FeeScheduleVersion/README.md) | `academicLevelIds[]` |
| [HousingRoomModel](../HousingRoom/README.md) | `academicLevelIds[]` |
| [FinancialPolicyVersionModel](../FinancialPolicyVersion/README.md) | `academicLevelIds[]` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Never delete a level in use. There is no status field to switch one off.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
