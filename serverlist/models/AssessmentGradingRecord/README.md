# AssessmentGradingRecordModel

**Purpose:** A score given to one response, automatically or by a grader; regrades add new revisions.

## Example

Slot 3 gets 2/2 automatically (revision 1). After a review the grader gives 1/2 (revision 2, with `reason`).

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `responseId` | StudentAssessmentResponseModel |
| `attemptId` | AssessmentAttemptModel |
| `gradedBy` | UserModel |
| `teachingAssignmentId` | TeachingAssignmentModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.)

### Embedded ids (no `ref`)

These ObjectId fields have no `ref`, so Mongoose `populate` does not work on them. Most hold the `_id` of an item inside another document's array (load that document and find the item by id). `CONFUSING_FIELDS.md` explains each one.

- `slotId`
- `rubricScores[].criterionId`

### Pointed to by

No other model points to this one.

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
