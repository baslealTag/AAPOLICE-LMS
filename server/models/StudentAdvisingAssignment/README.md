# StudentAdvisingAssignmentModel

**Purpose:** An advisor assigned to one enrollment, one class group or one cohort.

## Example

Dr. Hana advises class group "Mech Y2 A". Abebe's course selection request is routed to her through `advisingAssignmentId`.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `userPositionId` | UserPositionModel |
| `advisorUserId` | UserModel |
| `enrollmentId` | StudentProgramEnrollmentModel |
| `classGroupId` | StudentClassGroupModel |
| `cohortId` | CohortModel |
| `programId` | ProgramModel |
| `academicTermId` | AcademicTermModel |
| `substituteForId` | StudentAdvisingAssignmentModel |
| `assignedBy` | UserModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `importBatchId` (The import that created the record (only for imported records).)

### Pointed to by

| Model | Field |
| --- | --- |
| StudentAdvisingAssignmentModel | `substituteForId` |
| CourseSelectionRequestModel | `advisingAssignmentId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
