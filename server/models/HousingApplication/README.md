# HousingApplicationModel

A student's request for a dormitory place for a year or a term. Approval means the student may get a bed; the bed itself comes with a HousingAllocation.

## Who uses it and when

- **The student** applies.
- **The housing office** scores, approves, waitlists or rejects.

## Example

```js
{ applicationNumber: "HA-2026-0210", studentId: saraStudent, academicYearId: y2026, academicTermId: null, campusId: mainCampus,
  preferences: [ { rank: 1, buildingCode: "block-12", roomType: "shared" } ],
  priority: { score: 80, reasons: ["from_outside_city"] }, status: "allocated", current: "yes" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `applicationNumber` | text |  |  | Number people use. Given by the system. Its look is set in [RecordNumberFormatModel](../RecordNumberFormat/README.md). |
| `studentId` | id of [StudentModel](../Student/README.md) |  |  | The student. |
| `enrollmentId` | id of [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |  |  | The program. |
| `academicYearId` | id of [AcademicYearModel](../AcademicYear/README.md) |  |  | The year. |
| `academicTermId` | id of [AcademicTermModel](../AcademicTerm/README.md) |  |  | One term only. Empty (`null`) means the whole year. |
| `campusId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Campus wanted. |
| `preferences[]` | list of objects, see below |  |  | Wishes, best first. |
| `preferredRoommateIds[]` | list of: id of [StudentModel](../Student/README.md) |  |  | Students they want to live with. |
| `specialNeeds` | object, see below (hidden from queries by default) |  |  | Private health or disability information. |
| `priority` | object, see below |  |  | Order when there are not enough beds. |
| `formSubmissionId` | id of [FormSubmissionModel](../FormSubmission/README.md) |  |  | Answers to an extra form. |
| `workflowDefinitionId` | id of [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |  |  | Approval route used. |
| `workflowInstanceId` | id of [WorkflowInstanceModel](../WorkflowInstance/README.md) |  |  | The running approval. |
| `status` | `draft` \| `submitted` \| `under_review` \| `approved` \| `waitlisted` \| `allocated` \| `rejected` \| `withdrawn` |  | `draft` | See Lifecycle. |
| `current` | `yes` \| `no` |  | `yes` | `no` once rejected, withdrawn or replaced. |
| `previousApplicationId` | id of [HousingApplicationModel](../HousingApplication/README.md) |  |  | The earlier application it follows. |
| `submittedAt` | date |  |  | When it was sent. |
| `withdrawnAt` | date |  |  | When it was taken back. |
| `decidedAt` | date |  |  | When it was decided. |
| `decidedBy` | id of [UserModel](../User/README.md) |  |  | Who decided. |
| `decisionNote` | Amharic + English text |  |  | Explanation. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `preferences[]`

Wishes, best first.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `rank` | number |  |  | 1 = first choice. |
| `buildingCode` | text (lowercased) |  |  | Building wanted. |
| `roomType` | `single` \| `double` \| `shared` \| `apartment` \| `other` |  |  | Kind of room wanted. |

### `specialNeeds`

Private health or disability information. **Hidden** from normal queries.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `requiredFeatures[]` | list of: text (lowercased) |  |  | Features the room must have, the same values as `HousingRoom.features`. |
| `description` | text |  |  | Explanation. |
| `evidencePaths[]` | list of: text |  |  | Paths of private files. |

### `priority`

Order when there are not enough beds.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `score` | number |  | `0` | Higher goes first. |
| `reasons[]` | list of: text |  |  | Why the score is what it is. |
| `calculatedAt` | date |  |  | When it was calculated. |

## Lifecycle

| Status | Meaning |
| --- | --- |
| `draft` | Being prepared |
| `submitted`, `under_review` | Waiting for a decision |
| `approved` | May get a bed |
| `waitlisted` | Accepted, but no bed is free |
| `allocated` | Has a bed |
| `rejected`, `withdrawn` | Closed |

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `applicationNumber` | **Unique**, only when `applicationNumber` is set | Numbers do not repeat. |
| `tenantId`, `studentId`, `academicYearId`, `academicTermId` | **Unique**, only when `current` is `yes` and `studentId` is set and `academicYearId` is set | Only one live application per student and period. |
| `tenantId`, `academicYearId`, `status`, `priority.score`, `submittedAt` | Lookup | Waiting list: highest score first, then earliest. |
| `tenantId`, `workflowInstanceId` | **Unique**, only when `workflowInstanceId` is set | One approval belongs to one application. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `studentId` | [StudentModel](../Student/README.md) |
| `enrollmentId` | [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |
| `academicYearId` | [AcademicYearModel](../AcademicYear/README.md) |
| `academicTermId` | [AcademicTermModel](../AcademicTerm/README.md) |
| `campusId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `preferredRoommateIds[]` | [StudentModel](../Student/README.md) |
| `formSubmissionId` | [FormSubmissionModel](../FormSubmission/README.md) |
| `workflowDefinitionId` | [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |
| `workflowInstanceId` | [WorkflowInstanceModel](../WorkflowInstance/README.md) |
| `previousApplicationId` | [HousingApplicationModel](../HousingApplication/README.md) |
| `decidedBy` | [UserModel](../User/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [HousingApplicationModel](../HousingApplication/README.md) | `previousApplicationId` |
| [HousingAllocationModel](../HousingAllocation/README.md) | `housingApplicationId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Refuse a one-term application when the student has one for the whole year. The index does not see this.
- Show `specialNeeds` only to authorized staff.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 13 housing and student services](../designs/BATCH_13_HOUSING_AND_STUDENT_SERVICES.md)
