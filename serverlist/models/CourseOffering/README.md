# CourseOfferingModel

**Purpose:** One CourseVersion taught in one term as one section, with its capacity and class groups.

## Example

MATH201 v3, T1, section A, capacity 60, `classGroupIds` → [Mech Y2 A]. Teaching assignments, timetable entries and course registrations point to this offering.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `academicTermId` | AcademicTermModel |
| `courseId` | CourseModel |
| `courseVersionId` | CourseVersionModel |
| `offeringUnitId` | OrganizationUnitModel |
| `campusId` | OrganizationUnitModel |
| `studyModeId` | StudyModeModel |
| `classGroupIds[]` | StudentClassGroupModel |
| `curriculumRequirements[].curriculumVersionId` | CurriculumVersionModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `importBatchId` (The import that created the record (only for imported records).); `createdBy` (The user who created the record.)

### Embedded ids (no `ref`)

These ObjectId fields have no `ref`, so Mongoose `populate` does not work on them. Most hold the `_id` of an item inside another document's array (load that document and find the item by id). `CONFUSING_FIELDS.md` explains each one.

- `curriculumRequirements[].requirementId`

### Pointed to by

| Model | Field |
| --- | --- |
| TeachingAssignmentModel | `courseOfferingId` |
| CourseSelectionRequestModel | `additions[].courseOfferingId` |
| CourseSelectionRequestModel | `removals[].courseOfferingId` |
| CourseSelectionRequestModel | `resultingLoad[].courseOfferingId` |
| StudentCourseRegistrationModel | `courseOfferingId` |
| TimetableEntryModel | `courseOfferingId` |
| ClassSessionModel | `courseOfferingId` |
| AttendanceRecordModel | `courseOfferingId` |
| ELearningCourseModel | `courseOfferingId` |
| CourseTeachingPlanModel | `courseOfferingId` |
| CourseLearningMaterialModel | `courseOfferingId` |
| AssessmentSchemeVersionModel | `courseOfferingId` |
| AssessmentModel | `courseOfferingId` |
| StudentAssessmentAssignmentModel | `courseOfferingId` |
| CourseResultModel | `courseOfferingId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
