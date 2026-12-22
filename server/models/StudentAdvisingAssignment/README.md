# StudentAdvisingAssignmentModel

Says which staff member advises which students. An advisor can be given one student, a whole class, or one program within an intake.

## Who uses it and when

- **The department head** assigns advisors.
- **Course selection and add/drop** find the student's advisor here.
- **Advisors** see their students.

## Example

```js
{ userPositionId: meronLecturer, advisorUserId: meronUser, scopeType: "class_group", classGroupId: mechY2A,
  role: "primary", status: "active" }
```
Every student in Mechanical Year 2 A now has Meron as advisor, unless they have a personal one.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `userPositionId` | id of [UserPositionModel](../UserPosition/README.md) |  |  | The advisor's appointment. |
| `advisorUserId` | id of [UserModel](../User/README.md) |  |  | The advisor's account, copied for quick lookup. |
| `scopeType` | `enrollment` \| `class_group` \| `cohort` |  |  | Who is advised: one `enrollment`, one `class_group`, or one `cohort`. |
| `enrollmentId` | id of [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |  |  | The student's enrollment, for scope `enrollment`. |
| `classGroupId` | id of [StudentClassGroupModel](../StudentClassGroup/README.md) |  |  | The class, for scope `class_group`. |
| `cohortId` | id of [CohortModel](../Cohort/README.md) |  |  | The intake, for scope `cohort`. |
| `programId` | id of [ProgramModel](../Program/README.md) |  |  | Program within the intake. Required for scope `cohort`. |
| `academicTermId` | id of [AcademicTermModel](../AcademicTerm/README.md) |  |  | Limits it to one term. Empty means the dates decide. |
| `validFrom` | date |  |  | First day. |
| `validUntil` | date |  |  | Last day. |
| `role` | `primary` \| `substitute` |  | `primary` | `primary`, or `substitute` for a temporary replacement. |
| `substituteForId` | id of [StudentAdvisingAssignmentModel](../StudentAdvisingAssignment/README.md) |  |  | The assignment being covered. |
| `status` | `active` \| `ended` \| `cancelled` |  | `active` | `active`, `ended` or `cancelled`. |
| `reason` | Amharic + English text |  |  | Why it was changed. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `assignedBy` | id of [UserModel](../User/README.md) |  |  | Who made the assignment. |

## Lifecycle

`active` → `ended` or `cancelled`. To change advisor, end the old assignment before adding the new one.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `scopeType`, `enrollmentId`, `status` | Lookup | Personal advisor of a student. |
| `tenantId`, `scopeType`, `classGroupId`, `status` | Lookup | Advisor of a class. |
| `tenantId`, `scopeType`, `cohortId`, `programId`, `status` | Lookup | Advisor of an intake. |
| `tenantId`, `userPositionId`, `status` | Lookup | Students advised under an appointment. |
| `tenantId`, `advisorUserId`, `status` | Lookup | "My students". |
| `tenantId`, `scopeType`, `enrollmentId`, `role` | **Unique**, only when `scopeType` is `enrollment` and `role` is `primary` and `status` is `active` and `enrollmentId` is set | One active primary advisor per student enrollment. |
| `tenantId`, `scopeType`, `classGroupId`, `role` | **Unique**, only when `scopeType` is `class_group` and `role` is `primary` and `status` is `active` and `classGroupId` is set | One active primary advisor per class. |
| `tenantId`, `scopeType`, `cohortId`, `programId`, `role` | **Unique**, only when `scopeType` is `cohort` and `role` is `primary` and `status` is `active` and `cohortId` is set and `programId` is set | One active primary advisor per program and intake. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `userPositionId` | [UserPositionModel](../UserPosition/README.md) |
| `advisorUserId` | [UserModel](../User/README.md) |
| `enrollmentId` | [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |
| `classGroupId` | [StudentClassGroupModel](../StudentClassGroup/README.md) |
| `cohortId` | [CohortModel](../Cohort/README.md) |
| `programId` | [ProgramModel](../Program/README.md) |
| `academicTermId` | [AcademicTermModel](../AcademicTerm/README.md) |
| `substituteForId` | [StudentAdvisingAssignmentModel](../StudentAdvisingAssignment/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `assignedBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [StudentAdvisingAssignmentModel](../StudentAdvisingAssignment/README.md) | `substituteForId` |
| [CourseSelectionRequestModel](../CourseSelectionRequest/README.md) | `advisingAssignmentId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Fill exactly one of the three targets, the one named by `scopeType`.
- The position must be active with `advisingEligible: "yes"`.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 05 course delivery and advising](../designs/BATCH_05_COURSE_DELIVERY_AND_ADVISING.md)
