# ImportRowModel

**Purpose:** One row of an import file: the cleaned data, validation errors and the records it created.

## Example

Row 14 of the batch creates Course `meng201`; `result.records` holds `{model: "Course", recordId, operation: "created"}`.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `batchId` | ImportBatchModel |
| `result.studentIdentifierId` | StudentIdentifierModel |
| `result.enrollmentGroupId` | StudentEnrollmentGroupModel |
| `result.programEnrollmentId` | StudentProgramEnrollmentModel |
| `result.programPlacementId` | StudentProgramPlacementModel |
| `result.personId` | PersonModel |
| `result.studentId` | StudentModel |
| `result.appointmentId` | UserPositionModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Embedded ids (no `ref`)

These ObjectId fields have no `ref`, so Mongoose `populate` does not work on them. Most hold the `_id` of an item inside another document's array (load that document and find the item by id). `CONFUSING_FIELDS.md` explains each one.

- `result.records[].recordId`

### Pointed to by

No other model points to this one.

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
