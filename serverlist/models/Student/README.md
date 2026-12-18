# StudentModel

**Purpose:** A person as a student of one tenant. Program details live in StudentProgramEnrollment.

## Example

Abebe's Student at AASTU has `personId` → Abebe. His identifiers, enrollments and course registrations point to it.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `personId` | PersonModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `importBatchId` (The import that created the record (only for imported records).); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| StudentIdentifierModel | `studentId` |
| StudentEnrollmentGroupModel | `studentId` |
| StudentProgramEnrollmentModel | `studentId` |
| ImportRowModel | `result.studentId` |
| IssuedDocumentModel | `studentId` |
| TenantMembershipModel | `studentId` |
| InitialStudentRegistrationModel | `result.studentId` |
| StudentTermRegistrationModel | `studentId` |
| StudentCourseRegistrationModel | `studentId` |
| AttendanceRecordModel | `studentId` |
| StudentAssessmentAssignmentModel | `studentId` |
| AssessmentAttemptModel | `studentId` |
| StudentAssessmentResponseModel | `studentId` |
| AssessmentResultModel | `studentId` |
| CourseResultModel | `studentId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
