# StudentPathwayChoiceModel

One student's answer in a choice window: the programs they want, in order, and which one they finally got.

## Who uses it and when

- **The student** ranks the options and submits.
- **The allocation service or reviewers** decide.
- **The placement service** then creates the StudentProgramPlacement.

## Example

```js
{ windowId: deptSelection2027, enrollmentId: abebeBsc, currentPlacementId: commonEngineering,
  rankedPreferences: [ { rank: 1, optionId: electricalOption }, { rank: 2, optionId: mechanicalOption } ],
  selectedOptionId: mechanicalOption, status: "approved" }
```
Electrical was full, so Abebe got his second choice.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university. |
| `windowId` | id of [PathwayChoiceWindowModel](../PathwayChoiceWindow/README.md) |  |  | The choice window. |
| `enrollmentId` | id of [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |  |  | The student's enrollment. |
| `currentPlacementId` | id of [StudentProgramPlacementModel](../StudentProgramPlacement/README.md) |  |  | Stage the student was in when choosing. |
| `rankedPreferences[]` | list of objects, see below |  |  | What the student wants, best first. |
| `selectedOptionId` | id (no `ref`) |  |  | The option finally given. |
| `workflowInstanceId` | id of [WorkflowInstanceModel](../WorkflowInstance/README.md) |  |  | The approval, if there is one. |
| `status` | `draft` \| `pending` \| `approved` \| `rejected` |  | `draft` | See Lifecycle. |
| `submittedAt` | date |  |  | When the student submitted. |
| `decisionAt` | date |  |  | When the result was decided. |
| `assignedAt` | date |  |  | When the new placement was created. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `rankedPreferences[]`

What the student wants, best first.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `rank` | number |  |  | 1 is the first choice. |
| `optionId` | id (no `ref`) |  |  | An item in the window's `options[]`. |

## Lifecycle

`draft` (student can still edit) → `pending` → `approved` or `rejected`. A rejected student cannot add another choice in the same window; a new window is needed.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `windowId`, `enrollmentId` | **Unique** | One answer per student per window. |
| `tenantId`, `workflowInstanceId` | **Unique**, only when `workflowInstanceId` is set | One approval belongs to one choice. |
| `tenantId`, `windowId`, `status` | Lookup | Choices waiting in a window. |
| `tenantId`, `enrollmentId`, `submittedAt` | Lookup | A student's choices over time. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `windowId` | [PathwayChoiceWindowModel](../PathwayChoiceWindow/README.md) |
| `enrollmentId` | [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |
| `currentPlacementId` | [StudentProgramPlacementModel](../StudentProgramPlacement/README.md) |
| `workflowInstanceId` | [WorkflowInstanceModel](../WorkflowInstance/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Ids without a `ref`** (`populate` does not work on these; the field tables say what each one identifies): `rankedPreferences[].optionId`, `selectedOptionId`.

**Pointed to by**

| Model | Field |
| --- | --- |
| [StudentProgramPlacementModel](../StudentProgramPlacement/README.md) | `studentChoiceId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Ranks run 1, 2, 3 without gaps, and an option appears once.
- Submit only while the window is open.
- `selectedOptionId` must be one of the window's options.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
