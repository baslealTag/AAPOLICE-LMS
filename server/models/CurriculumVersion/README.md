# CurriculumVersionModel

**Purpose:** One version of a program's curriculum: study periods (Year 1 Sem 1, ...), required courses with their credits, prerequisites and completion rules.

## Example

`mech_regular` v1 (2026) has `programId` → Mechanical BSc. Requirement "MATH201 v3, 4 credits, Year 2 Sem 1" points to CourseVersion v3. Enrollments and class groups pin this curriculum.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `programId` | ProgramModel |
| `academicLevelIds[]` | AcademicLevelModel |
| `studyModeIds[]` | StudyModeModel |
| `requirements[].courseVersionId` | CourseVersionModel |
| `requirements[].academicLevelId` | AcademicLevelModel |
| `requirements[].prerequisites[].courseId` | CourseModel |
| `requirements[].prerequisites[].acceptedCourseVersionIds[]` | CourseVersionModel |
| `requirements[].corequisiteCourseIds[]` | CourseModel |
| `previousVersionId` | CurriculumVersionModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `importBatchId` (The import that created the record (only for imported records).); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| CurriculumVersionModel | `previousVersionId` |
| StudentProgramEnrollmentModel | `curriculumVersionId` |
| StudentProgramPlacementModel | `curriculumVersionId` |
| InitialStudentRegistrationModel | `placement.curriculumVersionId` |
| StudentClassGroupModel | `curriculumVersionId` |
| CourseOfferingModel | `curriculumRequirements[].curriculumVersionId` |
| StudentTermRegistrationModel | `curriculumVersionId` |
| CourseSelectionRequestModel | `additions[].curriculumVersionId` |
| CourseSelectionRequestModel | `removals[].curriculumVersionId` |
| CourseSelectionRequestModel | `resultingLoad[].curriculumVersionId` |
| StudentCourseRegistrationModel | `creditApplications[].curriculumVersionId` |
| CourseResultModel | `creditApplications[].curriculumVersionId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
