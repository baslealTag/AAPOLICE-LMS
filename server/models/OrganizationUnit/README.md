# OrganizationUnitModel

One part of a university: a campus, college, school, department or office. Units form a tree through `parentId`. Programs, courses, staff positions and permission limits all hang from units.

## Who uses it and when

- **Tenant admin** builds and maintains the tree.
- **Almost every academic screen** uses it: which department owns a course, which office a staff member works in, which campus a room is on.
- **Permission checks** use it to limit a staff member to one unit, optionally with the units below it.

## Example

```text
Main Campus                    type: Campus,     parentId: none
└─ College of Engineering      type: College,    parentId: Main Campus
   └─ Mechanical Engineering   type: Department, parentId: College of Engineering
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `name` | Amharic + English text | yes |  | Name of the unit, such as Mechanical Engineering Department. |
| `typeId` | id of [OrganizationUnitTypeModel](../OrganizationUnitType/README.md) |  |  | What kind of unit it is (Campus, College, Department). |
| `parentId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | The unit directly above. Empty for a top-level unit. |
| `description` | Amharic + English text |  |  | Optional description. |
| `status` | `active` \| `inactive` |  | `active` | `inactive` units keep their history but should not be used for new programs, courses or appointments. |
| `createdBy` | id of [UserModel](../User/README.md) | yes |  | The user account that created the record. |

## Lifecycle

`active` ↔ `inactive`. Deactivating a college does not touch its departments, programs or staff; the controller must decide what happens to them.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `name` | **Unique** | Intended to stop duplicate unit names. It compares the whole name object, so only an exact match of **both** languages is rejected. |
| `tenantId`, `parentId`, `status` | Lookup | Lists the children of a unit, for example all active departments of a college. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `typeId` | [OrganizationUnitTypeModel](../OrganizationUnitType/README.md) |
| `parentId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [AcademicYearModel](../AcademicYear/README.md) | `organizationUnitId` |
| [CourseModel](../Course/README.md) | `organizationUnitId` |
| [ProgramModel](../Program/README.md) | `organizationUnitId` |
| [PathwayChoiceWindowModel](../PathwayChoiceWindow/README.md) | `organizationUnitId` |
| [AcademicPolicyVersionModel](../AcademicPolicyVersion/README.md) | `organizationUnitId` |
| [AcademicPolicyVersionModel](../AcademicPolicyVersion/README.md) | `campusIds[]` |
| [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) | `campusId` |
| [CMSContentModel](../CMSContent/README.md) | `organizationUnitId` |
| [DelegationModel](../Delegation/README.md) | `organizationUnitId` |
| [LetterHeaderFooterVersionModel](../LetterHeaderFooterVersion/README.md) | `organizationUnitId` |
| [RegistrationCampaignModel](../RegistrationCampaign/README.md) | `organizationUnitId` |
| [RegistrationCampaignModel](../RegistrationCampaign/README.md) | `campusIds[]` |
| [RegistrationCampaignModel](../RegistrationCampaign/README.md) | `windows[].reviewAssignment.groups[].stepAssignments[].approverOrgUnitIds[]` |
| [OrganizationUnitModel](../OrganizationUnit/README.md) | `parentId` |
| [StaffAccessModel](../StaffAccess/README.md) | `organizationUnitId` |
| [StampModel](../Stamp/README.md) | `organizationUnitId` |
| [UserPositionModel](../UserPosition/README.md) | `organizationUnitId` |
| [WorkflowDefinitionModel](../WorkflowDefinition/README.md) | `organizationUnitId` |
| [WorkflowDefinitionModel](../WorkflowDefinition/README.md) | `steps[].orgunitId` |
| [WorkflowInstanceModel](../WorkflowInstance/README.md) | `organizationUnitId` |
| [WorkflowTaskModel](../WorkflowTask/README.md) | `orgunitId` |
| [AdmissionApplicationModel](../AdmissionApplication/README.md) | `choices[].campusId` |
| [InitialStudentRegistrationModel](../InitialStudentRegistration/README.md) | `placement.campusId` |
| [StudentClassGroupModel](../StudentClassGroup/README.md) | `campusId` |
| [StudentClassGroupModel](../StudentClassGroup/README.md) | `organizationUnitId` |
| [CourseOfferingModel](../CourseOffering/README.md) | `offeringUnitId` |
| [CourseOfferingModel](../CourseOffering/README.md) | `campusId` |
| [LearningSpaceModel](../LearningSpace/README.md) | `campusId` |
| [LearningSpaceModel](../LearningSpace/README.md) | `organizationUnitId` |
| [QuestionBankModel](../QuestionBank/README.md) | `ownerUnitId` |
| [GradeReportSubmissionModel](../GradeReportSubmission/README.md) | `offeringUnitId` |
| [StudentHoldModel](../StudentHold/README.md) | `responsibleUnitId` |
| [DisciplinaryCaseModel](../DisciplinaryCase/README.md) | `handlingUnitId`, `decision.communityService.supervisingUnitId`, `appeal.previousDecision.communityService.supervisingUnitId` |
| [GraduationApplicationModel](../GraduationApplication/README.md) | `clearances[].organizationUnitId` |
| [TranscriptFormatVersionModel](../TranscriptFormatVersion/README.md) | `organizationUnitId` |
| [FeeScheduleVersionModel](../FeeScheduleVersion/README.md) | `organizationUnitId` |
| [FeeScheduleVersionModel](../FeeScheduleVersion/README.md) | `campusIds[]` |
| [HousingRoomModel](../HousingRoom/README.md) | `campusId` |
| [HousingRoomModel](../HousingRoom/README.md) | `organizationUnitId` |
| [HousingApplicationModel](../HousingApplication/README.md) | `campusId` |
| [StudentServiceRequestModel](../StudentServiceRequest/README.md) | `handlingUnitId` |
| [FinancialPolicyVersionModel](../FinancialPolicyVersion/README.md) | `campusIds[]` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- `parentId` and `typeId` must belong to the same tenant.
- The parent's type must be allowed by OrganizationUnitType `allowedParentTypeIds`.
- A move must not create a loop (a college placed under its own department).

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
