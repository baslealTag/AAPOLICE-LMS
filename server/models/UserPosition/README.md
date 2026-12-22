# UserPositionModel

One staff appointment: a person holding a job in a unit, such as "Lecturer, Mechanical Engineering". Teaching, advising, delegation and document signing point to the appointment rather than to the person, so the title and unit at that time stay clear.

## Who uses it and when

- **HR or a department admin** creates appointments, or imports them from an outside HR system.
- **Course assignment** offers positions with `courseEligible: "yes"`; **advisor assignment** offers those with `advisingEligible: "yes"`.
- **Document issuing** prints `officialTitle` under the signature.

## Example

```js
{ userID: hanaUser, organizationUnitId: mechanicalDept,
  name: { en: "Lecturer", am: "መምህር" },
  officialTitle: { en: "Lecturer of Mechanical Engineering", am: "የሜካኒካል ምህንድስና መምህር" },
  startDate: "2026-09-11", status: "active", courseEligible: "yes", advisingEligible: "no" }
```
Dr. Hana may also be Department Head. That is a second UserPosition, with its own dates.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university the job is at. |
| `userID` | id of [UserModel](../User/README.md) |  |  | The account of the person holding the job. |
| `organizationUnitId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | The unit the job belongs to. |
| `name` | Amharic + English text | yes |  | Short name of the appointment, used on screens. |
| `officialTitle` | Amharic + English text | yes |  | Full formal title, used on letters and transcripts. |
| `startDate` | date |  |  | First day of the appointment. |
| `endDate` | date |  |  | Last day. Empty while there is no planned end. |
| `status` | `active` \| `expired` |  | `active` | `active` or `expired`. |
| `courseEligible` | `yes` \| `no` |  | `no` | Whether this appointment may be chosen to teach a course. |
| `advisingEligible` | `yes` \| `no` |  | `no` | Whether this appointment may be chosen to advise students. |
| `temporaryDelegateAssigned` | `yes` \| `no` |  | `no` | Whether someone is covering this job for now. |
| `delegated_personnel` | id of [UserModel](../User/README.md) | sometimes |  | The account covering the job. Required when `temporaryDelegateAssigned` is `yes`. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalPersonId` | text |  |  | The person's id in the outside HR system. Several appointments may share it. |
| `externalId` | text |  |  | The **appointment's** id in the outside HR system. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `assignedBy` | id of [UserModel](../User/README.md) |  |  | Who made the appointment. |

## Lifecycle

`active` → `expired` when the job ends. The status does not change when `endDate` passes, so either run a job that expires old appointments or always check the date too. Keep expired records: past courses and documents point to them.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `userID`, `status`, `startDate`, `_id` | Lookup | One person's appointments, newest first. |
| `tenantId`, `organizationUnitId`, `status`, `startDate`, `_id` | Lookup | Staff of a unit, newest appointment first. |
| `tenantId`, `courseEligible`, `status`, `organizationUnitId` | Lookup | Finds who may teach in a unit. |
| `tenantId`, `advisingEligible`, `status`, `organizationUnitId` | Lookup | Finds who may advise in a unit. |
| `tenantId`, `delegated_personnel`, `temporaryDelegateAssigned`, `status`, `endDate` | Lookup, only when `delegated_personnel` is set | Finds the jobs someone is covering. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Importing the same appointment twice is rejected. |
| `tenantId`, `sourceSystem`, `externalPersonId` | Lookup, only when `sourceSystem` is set and `externalPersonId` is set | Finds all imported appointments of one outside person. |
| `tenantId`, `name.en`, `status`, `_id` | Lookup | Search by appointment name in English. |
| `tenantId`, `officialTitle.en`, `status`, `_id` | Lookup | Search by official title in English. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `userID` | [UserModel](../User/README.md) |
| `organizationUnitId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `delegated_personnel` | [UserModel](../User/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `assignedBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [DelegationModel](../Delegation/README.md) | `fromPosition` |
| [ImportRowModel](../ImportRow/README.md) | `result.appointmentId` |
| [WorkflowTaskModel](../WorkflowTask/README.md) | `assignedPositionId` |
| [TeachingAssignmentModel](../TeachingAssignment/README.md) | `userPositionId` |
| [StudentAdvisingAssignmentModel](../StudentAdvisingAssignment/README.md) | `userPositionId` |
| [CourseSelectionRequestModel](../CourseSelectionRequest/README.md) | `advisorPositionId` |
| [QuestionBankModel](../QuestionBank/README.md) | `access[].userPositionId` |
| [StudentServiceRequestModel](../StudentServiceRequest/README.md) | `assignedPositionId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- An appointment is in force only when `status` is `active` and today is between `startDate` and `endDate`.
- Holding an appointment gives **no** permission. Permissions come from StaffAccess.
- Eligibility flags only make the position selectable; TeachingAssignment and StudentAdvisingAssignment make the real assignment.
- The person covering a job must belong to the same tenant.

## Known gaps in the current code

- The staff import sends `personId`, which this model ignores, so an imported appointment is not linked to anyone. `userID` stays empty.
- The general model README describes the appointment as linked straight to Person. The code links it to a User, so today a staff member needs an account before an appointment can name them.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
