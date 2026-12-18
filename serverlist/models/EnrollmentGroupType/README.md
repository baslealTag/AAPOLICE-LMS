# EnrollmentGroupTypeModel

**Purpose:** A kind of linked study arrangement, such as dual degree, fast track or concurrent study.

## Example

Type `dual_degree` is used by a StudentEnrollmentGroup that ties together a student's two program enrollments.

## Relationships

### This model points to

No links to other models apart from the standard ones below.

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| StudentEnrollmentGroupModel | `groupTypeId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
