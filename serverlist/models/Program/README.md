# ProgramModel

**Purpose:** An academic program a student can enroll in, for example "BSc Mechanical Engineering" or a pre-engineering entry program.

## Example

Program `mech_bsc` has `programType` → Degree, `academicLevels` → Undergraduate and `organizationUnitId` → Mechanical Engineering Department. Its curricula point back with `programId`.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `academicLevels[]` | AcademicLevelModel |
| `programType` | ProgramTypeModel |
| `organizationUnitId` | OrganizationUnitModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| ProgramPathwayVersionModel | `entryProgramId` |
| ProgramPathwayVersionModel | `decisionProgramId` |
| ProgramPathwayModel | `fromProgramId` |
| ProgramPathwayModel | `toProgramId` |
| PathwayChoiceWindowModel | `entryProgramId` |
| PathwayChoiceWindowModel | `decisionProgramId` |
| PathwayChoiceWindowModel | `options[].programId` |
| CurriculumVersionModel | `programId` |
| AcademicPolicyVersionModel | `programIds[]` |
| StudentProgramEnrollmentModel | `programId` |
| RegistrationCampaignModel | `programIds[]` |
| AdmissionApplicationModel | `choices[].programId` |
| InitialStudentRegistrationModel | `placement.programId` |
| StudentClassGroupModel | `programId` |
| StudentAdvisingAssignmentModel | `programId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
