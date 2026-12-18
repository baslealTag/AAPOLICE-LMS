# StudentIdentifierModel

**Purpose:** A student number (ID) given to a student, with its numbering rule and validity dates.

## Example

Student Abebe gets `studentNumber: "ETS0123/16"` → `studentId` Abebe. His program enrollment points to this identifier with `studentIdentifierId`.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `studentId` | StudentModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `importBatchId` (The import that created the record (only for imported records).); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| StudentProgramEnrollmentModel | `studentIdentifierId` |
| ImportRowModel | `result.studentIdentifierId` |
| InitialStudentRegistrationModel | `result.studentIdentifierId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
