# AcademicLevelModel

**Purpose:** The type/level of study: TVET, Undergraduate, Graduate, Postgraduate. Not the year of study.

## Example

Program "BSc Mechanical Engineering" has `academicLevels: [Undergraduate]`. A policy can be limited to Undergraduate with `academicLevelIds`.

## Relationships

### This model points to

No links to other models apart from the standard ones below.

Standard links: `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| AcademicYearModel | `academicLevelIds[]` |
| CourseVersionModel | `academicLevelIds[]` |
| ProgramModel | `academicLevels[]` |
| CurriculumVersionModel | `academicLevelIds[]` |
| CurriculumVersionModel | `requirements[].academicLevelId` |
| AcademicPolicyVersionModel | `academicLevelIds[]` |
| RegistrationCampaignModel | `academicLevelIds[]` |
| AdmissionApplicationModel | `choices[].academicLevelId` |
| InitialStudentRegistrationModel | `placement.academicLevelId` |
| StudentClassGroupModel | `academicLevelId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
