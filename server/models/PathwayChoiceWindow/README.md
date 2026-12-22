# PathwayChoiceWindowModel

A period in which certain students choose their next program, such as "department selection 2027". It holds who may take part, when it is open, which programs are offered, and how many places each has.

## Who uses it and when

- **The academic office** prepares it and gets publication approved.
- **Students** in the audience rank the options (StudentPathwayChoice).
- **The allocation service** uses `capacity` to decide who gets what.

## Example

```js
{ code: "dept_selection_2027", entryProgramId: engineering, decisionProgramId: engineering, pathwayVersionId: v2,
  audience: "cohort", cohortIds: [cohort2026], opensAt: "2027-06-01T05:00Z", closesAt: "2027-06-15T21:00Z",
  options: [ { pathwayId: toMechanical, programId: mechanical, displayOrder: 1, capacity: 120 },
             { pathwayId: toElectrical, programId: electrical, displayOrder: 2, capacity: 90 } ],
  status: "published" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university. |
| `code` | text (lowercased) |  |  | Short name of the window. |
| `name` | Amharic + English text | yes |  | Title shown to students. |
| `description` | Amharic + English text |  |  | Instructions. |
| `organizationUnitId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Unit responsible. |
| `entryProgramId` | id of [ProgramModel](../Program/README.md) |  |  | Program the students were admitted to. |
| `decisionProgramId` | id of [ProgramModel](../Program/README.md) |  |  | Program they are in now. |
| `pathwayVersionId` | id of [ProgramPathwayVersionModel](../ProgramPathwayVersion/README.md) |  |  | Published rules the options come from. |
| `formDefinitionId` | id of [FormDefinitionModel](../FormDefinition/README.md) |  |  | Extra questions to answer, if any. |
| `approvalWorkflowDefinitionId` | id of [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |  |  | Approval route for **publishing the window**. |
| `choiceWorkflowDefinitionId` | id of [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |  |  | Approval route for **each student's choice**. |
| `audience` | `cohort` \| `single_student` |  | `cohort` | `cohort` = everyone in the listed cohorts. `single_student` = one named enrollment. |
| `cohortIds[]` | list of: id of [CohortModel](../Cohort/README.md) |  |  | Cohorts taking part, for audience `cohort`. |
| `excludedEnrollments[]` | list of objects, see below |  |  | Exceptions: students of those cohorts who may not take part. |
| `targetEnrollmentId` | id of [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |  |  | The one enrollment, for audience `single_student`. |
| `opensAt` | date |  |  | Students can choose from this moment. |
| `closesAt` | date |  |  | Choosing ends at this moment. |
| `options[]` | list of objects, see below |  |  | Programs offered. |
| `approvalWorkflowInstanceId` | id of [WorkflowInstanceModel](../WorkflowInstance/README.md) |  |  | The running approval for publishing. |
| `status` | `draft` \| `pending_approval` \| `published` \| `closed` \| `cancelled` \| `rejected` |  | `draft` | See Lifecycle. |
| `publishedAt` | date |  |  | When it was published. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `excludedEnrollments[]`

Exceptions: students of those cohorts who may not take part.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `enrollmentId` | id of [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |  |  | The enrollment left out. |
| `reason` | Amharic + English text |  |  | Why. |

### `options[]`

Programs offered. Each option has its own `_id`, which students' choices store.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `pathwayId` | id of [ProgramPathwayModel](../ProgramPathway/README.md) |  |  | The allowed move behind this option. |
| `programId` | id of [ProgramModel](../Program/README.md) |  |  | Program it leads to, copied from the pathway. |
| `displayOrder` | number |  |  | Position on the screen. |
| `capacity` | number |  |  | Places available. Empty means no limit was set. |

## Lifecycle

| Status | Meaning |
| --- | --- |
| `draft` | Being prepared |
| `pending_approval` | Waiting for approval to publish |
| `published` | Open to students between `opensAt` and `closesAt` |
| `closed` | Finished |
| `cancelled` | Called off |
| `rejected` | Publication refused; it never opens |

After publishing, do not change options or exclusions. Make a new window instead.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `code` | **Unique** | Each window code exists once. |
| `tenantId`, `approvalWorkflowInstanceId` | **Unique**, only when `approvalWorkflowInstanceId` is set | One approval belongs to one window. |
| `tenantId`, `status`, `opensAt`, `closesAt` | Lookup | Finds windows open now. |
| `tenantId`, `targetEnrollmentId`, `status` | Lookup | Finds a student's special window. |
| `tenantId`, `cohortIds`, `status` | Lookup | Finds windows for a cohort. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `organizationUnitId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `entryProgramId` | [ProgramModel](../Program/README.md) |
| `decisionProgramId` | [ProgramModel](../Program/README.md) |
| `pathwayVersionId` | [ProgramPathwayVersionModel](../ProgramPathwayVersion/README.md) |
| `formDefinitionId` | [FormDefinitionModel](../FormDefinition/README.md) |
| `approvalWorkflowDefinitionId` | [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |
| `choiceWorkflowDefinitionId` | [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |
| `cohortIds[]` | [CohortModel](../Cohort/README.md) |
| `excludedEnrollments[].enrollmentId` | [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |
| `targetEnrollmentId` | [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |
| `options[].pathwayId` | [ProgramPathwayModel](../ProgramPathway/README.md) |
| `options[].programId` | [ProgramModel](../Program/README.md) |
| `approvalWorkflowInstanceId` | [WorkflowInstanceModel](../WorkflowInstance/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [StudentPathwayChoiceModel](../StudentPathwayChoice/README.md) | `windowId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Open means `published` **and** the current time is inside the dates.
- Every option's pathway must belong to `pathwayVersionId` and lead to its `programId`.
- Students whose enrollment is not active are left out automatically; do not list them as exclusions.
- Do not go over `capacity`. The schema does not count.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
