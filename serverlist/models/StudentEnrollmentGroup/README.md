# StudentEnrollmentGroupModel

**Purpose:** Groups one student's related program enrollments under one arrangement, for example a dual degree.

## Example

Abebe's dual-degree group has `groupTypeId` → dual_degree. Both of his program enrollments point to it with `enrollmentGroupId`.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `studentId` | StudentModel |
| `groupTypeId` | EnrollmentGroupTypeModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `importBatchId` (The import that created the record (only for imported records).); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| StudentProgramEnrollmentModel | `enrollmentGroupId` |
| ImportRowModel | `result.enrollmentGroupId` |
| InitialStudentRegistrationModel | `placement.enrollmentGroupId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
