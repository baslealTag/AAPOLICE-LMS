# StudyModeModel

**Purpose:** How students study: regular, extension, evening, weekend, online.

## Example

Enrollment `studyModeId` → Regular. A curriculum and a policy can be limited to Regular with `studyModeIds`.

## Relationships

### This model points to

No links to other models apart from the standard ones below.

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| AcademicYearModel | `studyModeIds[]` |
| CurriculumVersionModel | `studyModeIds[]` |
| AcademicPolicyVersionModel | `studyModeIds[]` |
| StudentProgramEnrollmentModel | `studyModeId` |
| RegistrationCampaignModel | `studyModeIds[]` |
| AdmissionApplicationModel | `choices[].studyModeId` |
| InitialStudentRegistrationModel | `placement.studyModeId` |
| StudentClassGroupModel | `studyModeId` |
| CourseOfferingModel | `studyModeId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
