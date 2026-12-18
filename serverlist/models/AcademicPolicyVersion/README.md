# AcademicPolicyVersionModel

**Purpose:** One version of the academic rules: credit load limits, registration rules, GPA rules, academic standing, progression and graduation rules, and which grading scale applies.

## Example

Policy `ug_regular` v3 applies to Undergraduate regular programs, sets max 21 credits, and points to grading scale `aastu_ug` v1. Each enrollment, placement and term registration pins the policy version it used.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `organizationUnitId` | OrganizationUnitModel |
| `programIds[]` | ProgramModel |
| `academicLevelIds[]` | AcademicLevelModel |
| `studyModeIds[]` | StudyModeModel |
| `campusIds[]` | OrganizationUnitModel |
| `gradingScaleVersionId` | GradingScaleVersionModel |
| `creditLoadRules.underloadWorkflowDefinitionId` | WorkflowDefinitionModel |
| `creditLoadRules.overloadWorkflowDefinitionId` | WorkflowDefinitionModel |
| `previousVersionId` | AcademicPolicyVersionModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `importBatchId` (The import that created the record (only for imported records).); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| AcademicPolicyVersionModel | `previousVersionId` |
| StudentProgramEnrollmentModel | `academicPolicyVersionId` |
| StudentProgramPlacementModel | `academicPolicyVersionId` |
| InitialStudentRegistrationModel | `placement.academicPolicyVersionId` |
| StudentTermRegistrationModel | `academicPolicyVersionId` |
| CourseResultModel | `academicPolicyVersionId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
