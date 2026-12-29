# ProgramModel

Something a student can be admitted to or placed in, such as "BSc in Mechanical Engineering", or a common first stage such as "Engineering". It is the stable name; courses and credits are in CurriculumVersion.

## Who uses it and when

- **The registrar and departments** maintain programs.
- **Admission and enrollment** store the program a student entered.
- **Pathways** connect one program to the next.

## Example

```js
{ code: "mech_bsc", name: { en: "Mechanical Engineering", am: "ሜካኒካል ምህንድስና" },
  academicLevels: [undergraduate], programType: degree, isAwardDestination: "yes",
  awardTitle: { en: "Bachelor of Science in Mechanical Engineering", am: "…" },
  organizationUnitId: mechanicalDept, status: "active" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university. |
| `code` | text (lowercased) |  |  | Short code. Stored in lowercase. |
| `name` | Amharic + English text | yes |  | Program name. |
| `academicLevels[]` | list of: id of [AcademicLevelModel](../AcademicLevel/README.md) |  |  | Level or levels it covers. Usually one; an integrated bachelor's and master's has two. |
| `programType` | id of [ProgramTypeModel](../ProgramType/README.md) | yes |  | Kind of program, such as Degree or Diploma. |
| `awardTitle` | Amharic + English text |  |  | Full title of the award, as on the certificate. |
| `isAwardDestination` | `yes` \| `no` |  | `yes` | Whether a student can **graduate** from it. `no` for a common entry stage. |
| `organizationUnitId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Department that runs it. |
| `status` | `draft` \| `active` \| `retired` |  | `draft` | `draft`, `active` or `retired`. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Lifecycle

`draft` → `active` → `retired`. A retired program takes no new students; those already in it continue.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `code` | **Unique** | Each program code exists once in a university. |
| `tenantId`, `organizationUnitId`, `status` | Lookup | A department's programs. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `academicLevels[]` | [AcademicLevelModel](../AcademicLevel/README.md) |
| `programType` | [ProgramTypeModel](../ProgramType/README.md) |
| `organizationUnitId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [ProgramPathwayVersionModel](../ProgramPathwayVersion/README.md) | `entryProgramId` |
| [ProgramPathwayVersionModel](../ProgramPathwayVersion/README.md) | `decisionProgramId` |
| [ProgramPathwayModel](../ProgramPathway/README.md) | `fromProgramId` |
| [ProgramPathwayModel](../ProgramPathway/README.md) | `toProgramId` |
| [PathwayChoiceWindowModel](../PathwayChoiceWindow/README.md) | `entryProgramId` |
| [PathwayChoiceWindowModel](../PathwayChoiceWindow/README.md) | `decisionProgramId` |
| [PathwayChoiceWindowModel](../PathwayChoiceWindow/README.md) | `options[].programId` |
| [CurriculumVersionModel](../CurriculumVersion/README.md) | `programId` |
| [AcademicPolicyVersionModel](../AcademicPolicyVersion/README.md) | `programIds[]` |
| [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) | `programId` |
| [RegistrationCampaignModel](../RegistrationCampaign/README.md) | `programIds[]` |
| [AdmissionApplicationModel](../AdmissionApplication/README.md) | `choices[].programId` |
| [InitialStudentRegistrationModel](../InitialStudentRegistration/README.md) | `placement.programId` |
| [StudentClassGroupModel](../StudentClassGroup/README.md) | `programId` |
| [StudentAdvisingAssignmentModel](../StudentAdvisingAssignment/README.md) | `programId` |
| [GraduationApplicationModel](../GraduationApplication/README.md) | `awardProgramId` |
| [TranscriptFormatVersionModel](../TranscriptFormatVersion/README.md) | `programIds[]` |
| [FeeScheduleVersionModel](../FeeScheduleVersion/README.md) | `programIds[]` |
| [FinancialPolicyVersionModel](../FinancialPolicyVersion/README.md) | `programIds[]` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- An `active` program should have at least one active CurriculumVersion.
- Graduation must check `isAwardDestination: "yes"`.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
