# StudentEnrollmentGroupModel

Links two or more program enrollments of **one student** that belong together, for example the two halves of a dual degree.

## Who uses it and when

- **The registrar** creates it when approving a linked arrangement.
- **Each StudentProgramEnrollment** in it points back with `enrollmentGroupId`.

## Example

```js
{ studentId: hana, groupTypeId: dualDegree, studentNumberPolicy: "shared", status: "active", startDate: "2026-09-11" }
```
Hana's BSc and MBA enrollments both store this group's id and use the same student number.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `studentId` | id of [StudentModel](../Student/README.md) | yes |  | The student. |
| `groupTypeId` | id of [EnrollmentGroupTypeModel](../EnrollmentGroupType/README.md) | yes |  | Kind of arrangement, such as dual degree. |
| `studentNumberPolicy` | `shared` \| `independent` |  | `independent` | `shared` = one student number for all, `independent` = each enrollment has its own. |
| `status` | `active` \| `completed` \| `cancelled` |  | `active` | `active`, `completed` when it ended normally, `cancelled` when it was stopped. |
| `startDate` | date |  |  | When the arrangement began. |
| `endDate` | date |  |  | When it ended. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Lifecycle

`active` → `completed` or `cancelled`. Ending the group does not end the enrollments; each has its own status.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `studentId`, `status` | Lookup | A student's groups. |
| `tenantId`, `groupTypeId`, `status` | Lookup | All students in one kind of arrangement. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `studentId` | [StudentModel](../Student/README.md) |
| `groupTypeId` | [EnrollmentGroupTypeModel](../EnrollmentGroupType/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) | `enrollmentGroupId` |
| [ImportRowModel](../ImportRow/README.md) | `result.enrollmentGroupId` |
| [InitialStudentRegistrationModel](../InitialStudentRegistration/README.md) | `placement.enrollmentGroupId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- All enrollments in the group must belong to `studentId`.
- With `shared`, they must all use the same StudentIdentifier.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
