# ELearningCourseModel

**Purpose:** The online workspace of one course offering (materials, plan, assessments).

## Example

The workspace of MATH201 section A has `courseOfferingId` → that offering. Teaching plans, materials and assessments point to it.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `courseOfferingId` | CourseOfferingModel |
| `courseId` | CourseModel |
| `courseVersionId` | CourseVersionModel |
| `academicTermId` | AcademicTermModel |
| `copiedFromId` | ELearningCourseModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| ELearningCourseModel | `copiedFromId` |
| CourseTeachingPlanModel | `eLearningCourseId` |
| CourseLearningMaterialModel | `eLearningCourseId` |
| AssessmentModel | `eLearningCourseId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
