# CourseModel

**Purpose:** The permanent identity of a course in the catalog, mainly its code (MATH201). Its name and content live in CourseVersion.

## Example

Course `math201` has `currentVersionId` → CourseVersion v3 "Engineering Mathematics II". Curricula and offerings use the version; prerequisites use the course.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `organizationUnitId` | OrganizationUnitModel |
| `currentVersionId` | CourseVersionModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `importBatchId` (The import that created the record (only for imported records).); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| CourseVersionModel | `courseId` |
| CurriculumVersionModel | `requirements[].prerequisites[].courseId` |
| CurriculumVersionModel | `requirements[].corequisiteCourseIds[]` |
| CourseOfferingModel | `courseId` |
| StudentCourseRegistrationModel | `courseId` |
| ELearningCourseModel | `courseId` |
| QuestionBankModel | `courseIds[]` |
| QuestionModel | `courseIds[]` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
