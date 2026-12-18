# UserPositionModel

**Purpose:** A staff appointment: a user holding a position in a unit, with flags for teaching and advising.

## Example

Dr. Hana is "Lecturer, Mechanical Engineering" (`organizationUnitId`) with `courseEligible: "yes"`. Teaching assignments point to this position.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `userID` | UserModel |
| `organizationUnitId` | OrganizationUnitModel |
| `delegated_personnel` | UserModel |
| `assignedBy` | UserModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `importBatchId` (The import that created the record (only for imported records).)

### Pointed to by

| Model | Field |
| --- | --- |
| DelegationModel | `fromPosition` |
| ImportRowModel | `result.appointmentId` |
| WorkflowTaskModel | `assignedPositionId` |
| TeachingAssignmentModel | `userPositionId` |
| StudentAdvisingAssignmentModel | `userPositionId` |
| CourseSelectionRequestModel | `advisorPositionId` |
| QuestionBankModel | `access[].userPositionId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
