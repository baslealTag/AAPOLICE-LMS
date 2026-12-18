# CourseResultModel

**Purpose:** The final, versioned course grade of a student in one course registration.

## Example

Abebe's MATH201 result: total 86.4 → rounded 86 → band A- (3.75) from grading scale v1, approved; a later correction creates version 2.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `studentCourseRegistrationId` | StudentCourseRegistrationModel |
| `studentId` | StudentModel |
| `courseOfferingId` | CourseOfferingModel |
| `courseVersionId` | CourseVersionModel |
| `academicTermId` | AcademicTermModel |
| `assessmentSchemeVersionId` | AssessmentSchemeVersionModel |
| `academicPolicyVersionId` | AcademicPolicyVersionModel |
| `gradingScaleVersionId` | GradingScaleVersionModel |
| `componentScores[].contributingResultIds[]` | AssessmentResultModel |
| `creditApplications[].enrollmentId` | StudentProgramEnrollmentModel |
| `creditApplications[].curriculumVersionId` | CurriculumVersionModel |
| `previousResultId` | CourseResultModel |
| `approvedBy` | UserModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `importBatchId` (The import that created the record (only for imported records).); `createdBy` (The user who created the record.)

### Embedded ids (no `ref`)

These ObjectId fields have no `ref`, so Mongoose `populate` does not work on them. Most hold the `_id` of an item inside another document's array (load that document and find the item by id). `CONFUSING_FIELDS.md` explains each one.

- `componentScores[].componentId`
- `gradeBandId`
- `specialGradeId`
- `creditApplications[].requirementId`
- `gradeChangeRequestId`

### Pointed to by

| Model | Field |
| --- | --- |
| CourseResultModel | `previousResultId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
