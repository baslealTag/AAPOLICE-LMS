# StudentIdentifierModel

A student number, such as `ETS0123/16`, given to a student, with the rule it was issued under and how long it is valid.

## Who uses it and when

- **Initial registration** issues it; **imports** bring in old numbers.
- **Search screens** find students by it.
- **Enrollments** name the number they use.

## Example

```js
{ studentId: abebeStudent, studentNumber: "ETS0123/16", numberPolicy: "program_specific",
  status: "active", validFrom: "2023-10-01" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `studentId` | id of [StudentModel](../Student/README.md) | yes |  | The student who has the number. |
| `studentNumber` | text | yes |  | The number exactly as written, stored as text so leading zeros survive. |
| `numberPolicy` | `institution_lifetime` \| `enrollment_group` \| `program_specific` \| `legacy` |  | `program_specific` | How the number is used. `institution_lifetime` = one number for life, `enrollment_group` = shared by linked programs, `program_specific` = one per program, `legacy` = from an old system. |
| `status` | `active` \| `inactive` |  | `active` | `inactive` numbers are no longer used but still find the student's history. |
| `validFrom` | date |  |  | When it started to be used. |
| `validUntil` | date |  |  | When it stopped. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Lifecycle

`active` → `inactive` when replaced. Keep old numbers so old documents can still be traced.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `studentNumber` | **Unique** | A number belongs to one student and is never used again, even when inactive. |
| `tenantId`, `studentId`, `status`, `validFrom` | Lookup | A student's current number. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `studentId` | [StudentModel](../Student/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) | `studentIdentifierId` |
| [ImportRowModel](../ImportRow/README.md) | `result.studentIdentifierId` |
| [InitialStudentRegistrationModel](../InitialStudentRegistration/README.md) | `result.studentIdentifierId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- An enrollment's `studentIdentifierId` must belong to the same student.
- Read numbers from Excel as text.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
