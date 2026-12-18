# TeachingAssignmentModel

**Purpose:** A course-eligible staff position assigned to teach (or grade) one course offering.

## Example

Dr. Hana's position is `primary_instructor` of MATH201 section A. Her class sessions, materials and assessments record this assignment.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `courseOfferingId` | CourseOfferingModel |
| `userPositionId` | UserPositionModel |
| `userId` | UserModel |
| `classGroupIds[]` | StudentClassGroupModel |
| `substituteForId` | TeachingAssignmentModel |
| `assignedBy` | UserModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `importBatchId` (The import that created the record (only for imported records).)

### Pointed to by

| Model | Field |
| --- | --- |
| TeachingAssignmentModel | `substituteForId` |
| TimetableEntryModel | `teachingAssignmentIds[]` |
| ClassSessionModel | `teachingAssignmentId` |
| CourseLearningMaterialModel | `teachingAssignmentId` |
| AssessmentModel | `teachingAssignmentId` |
| AssessmentGradingRecordModel | `teachingAssignmentId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
