# StudentProgramEnrollmentModel

**Purpose:** A student's enrollment in one program, with the curriculum, policy, pathway, campus, cohort and study mode fixed at admission.

## Example

Abebe's enrollment: `studentId` → Abebe, `programId` → Pre-Engineering, `curriculumVersionId` → preeng 2025, `cohortId` → 2025 intake, `campusId` → Main campus. Term registrations point to it every term.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `studentId` | StudentModel |
| `studentIdentifierId` | StudentIdentifierModel |
| `enrollmentGroupId` | StudentEnrollmentGroupModel |
| `programId` | ProgramModel |
| `curriculumVersionId` | CurriculumVersionModel |
| `academicPolicyVersionId` | AcademicPolicyVersionModel |
| `pathwayVersionId` | ProgramPathwayVersionModel |
| `campusId` | OrganizationUnitModel |
| `cohortId` | CohortModel |
| `studyModeId` | StudyModeModel |
| `previousEnrollmentId` | StudentProgramEnrollmentModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `importBatchId` (The import that created the record (only for imported records).); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| PathwayChoiceWindowModel | `excludedEnrollments[].enrollmentId` |
| PathwayChoiceWindowModel | `targetEnrollmentId` |
| StudentProgramEnrollmentModel | `previousEnrollmentId` |
| StudentProgramPlacementModel | `enrollmentId` |
| StudentPathwayChoiceModel | `enrollmentId` |
| RegistrationCampaignModel | `targetEnrollmentId` |
| ImportRowModel | `result.programEnrollmentId` |
| IssuedDocumentModel | `programEnrollmentId` |
| InitialStudentRegistrationModel | `result.enrollmentId` |
| RegistrationExceptionRequestModel | `targetEnrollmentId` |
| StudentAdvisingAssignmentModel | `enrollmentId` |
| StudentTermRegistrationModel | `enrollmentId` |
| CourseSelectionRequestModel | `enrollmentId` |
| StudentCourseRegistrationModel | `creditApplications[].enrollmentId` |
| CourseResultModel | `creditApplications[].enrollmentId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
