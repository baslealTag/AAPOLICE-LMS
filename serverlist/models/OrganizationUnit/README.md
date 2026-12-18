# OrganizationUnitModel

**Purpose:** A unit inside a tenant: campus, college, school, department, office.

## Example

"Mechanical Engineering Department" has `typeId` → Department and `parentId` → College of Engineering. Programs, courses and staff positions point to it.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `typeId` | OrganizationUnitTypeModel |
| `parentId` | OrganizationUnitModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| AcademicYearModel | `organizationUnitId` |
| CourseModel | `organizationUnitId` |
| ProgramModel | `organizationUnitId` |
| PathwayChoiceWindowModel | `organizationUnitId` |
| AcademicPolicyVersionModel | `organizationUnitId` |
| AcademicPolicyVersionModel | `campusIds[]` |
| StudentProgramEnrollmentModel | `campusId` |
| CMSContentModel | `organizationUnitId` |
| DelegationModel | `organizationUnitId` |
| LetterHeaderFooterVersionModel | `organizationUnitId` |
| RegistrationCampaignModel | `organizationUnitId` |
| RegistrationCampaignModel | `campusIds[]` |
| RegistrationCampaignModel | `windows[].reviewAssignment.groups[].stepAssignments[].approverOrgUnitIds[]` |
| OrganizationUnitModel | `parentId` |
| StaffAccessModel | `organizationUnitId` |
| StampModel | `organizationUnitId` |
| UserPositionModel | `organizationUnitId` |
| WorkflowDefinitionModel | `organizationUnitId` |
| WorkflowDefinitionModel | `steps[].orgunitId` |
| WorkflowInstanceModel | `organizationUnitId` |
| WorkflowTaskModel | `orgunitId` |
| AdmissionApplicationModel | `choices[].campusId` |
| InitialStudentRegistrationModel | `placement.campusId` |
| StudentClassGroupModel | `campusId` |
| StudentClassGroupModel | `organizationUnitId` |
| CourseOfferingModel | `offeringUnitId` |
| CourseOfferingModel | `campusId` |
| LearningSpaceModel | `campusId` |
| LearningSpaceModel | `organizationUnitId` |
| QuestionBankModel | `ownerUnitId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
