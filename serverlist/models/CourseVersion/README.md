# CourseVersionModel

**Purpose:** One version of a course's content: name, contact hours, learning outcomes and syllabus. A change to the content makes a new version.

## Example

`math201` v3 has `courseId` → Course `math201` and `previousVersionId` → v2. A curriculum requirement points to v3, and next term's offering of MATH201 also points to v3.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `courseId` | CourseModel |
| `academicLevelIds[]` | AcademicLevelModel |
| `previousVersionId` | CourseVersionModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `importBatchId` (The import that created the record (only for imported records).); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| CourseModel | `currentVersionId` |
| CourseVersionModel | `previousVersionId` |
| CurriculumVersionModel | `requirements[].courseVersionId` |
| CurriculumVersionModel | `requirements[].prerequisites[].acceptedCourseVersionIds[]` |
| CourseOfferingModel | `courseVersionId` |
| StudentCourseRegistrationModel | `courseVersionId` |
| ELearningCourseModel | `courseVersionId` |
| QuestionModel | `learningOutcomes[].courseVersionId` |
| CourseResultModel | `courseVersionId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
