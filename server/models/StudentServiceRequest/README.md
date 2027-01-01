# StudentServiceRequestModel

A general request to a student office, such as a new ID card, leave of absence, counselling or a repair. It includes the conversation and the result.

## Who uses it and when

- **The student** asks.
- **An office** takes it and one staff member handles it.

## Example

```js
{ requestNumber: "SR-2026-0344", studentId: abebeStudent, serviceType: "id_card", subject: "Lost ID card",
  handlingUnitId: registrarOffice, assignedPositionId: hanaRegistrar,
  messages: [ { text: "Please send the police report.", visibility: "student", sentBy: hanaUser },
              { text: "Second lost card this year.", visibility: "staff", sentBy: hanaUser } ],
  resolution: { outcome: "completed" }, status: "resolved" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `requestNumber` | text |  |  | Number people use. Given by the system. Its look is set in [RecordNumberFormatModel](../RecordNumberFormat/README.md). |
| `studentId` | id of [StudentModel](../Student/README.md) |  |  | The student. |
| `enrollmentId` | id of [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |  |  | The program, when it matters. |
| `serviceType` | `id_card` \| `leave_of_absence` \| `withdrawal` \| `counselling` \| `disability_support` \| `health` \| `housing_maintenance` \| `complaint` \| `other` |  |  | What is asked for. |
| `subject` | text |  |  | Short title. |
| `description` | text |  |  | Explanation. |
| `attachmentPaths[]` | list of: text |  |  | Paths of private files. |
| `priority` | `low` \| `normal` \| `high` \| `urgent` |  | `normal` | How urgent it is. |
| `confidentiality` | `standard` \| `restricted` |  | `standard` | `restricted` = only the assigned staff and the student may read it. |
| `requestedFrom` | date |  |  | First day **asked for**, for leave of absence and similar. |
| `requestedUntil` | date |  |  | Last day asked for. |
| `approvedFrom` | date |  |  | First day **allowed**. |
| `approvedUntil` | date |  |  | Last day allowed. May be earlier than asked for. |
| `related` | object, see below |  |  | The record it is about. |
| `handlingUnitId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Office that handles it. |
| `assignedPositionId` | id of [UserPositionModel](../UserPosition/README.md) |  |  | Staff member who took it, by appointment. |
| `assignedAt` | date |  |  | When they took it. |
| `dueAt` | date |  |  | The office's target date. |
| `messages[]` | list of objects, see below |  |  | The conversation, oldest first. |
| `formSubmissionId` | id of [FormSubmissionModel](../FormSubmission/README.md) |  |  | Answers to an extra form. |
| `workflowDefinitionId` | id of [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |  |  | Approval route, for services that need one. |
| `workflowInstanceId` | id of [WorkflowInstanceModel](../WorkflowInstance/README.md) |  |  | The running approval. |
| `resolution` | object, see below |  |  | The result. |
| `status` | `draft` \| `submitted` \| `in_progress` \| `waiting_for_student` \| `resolved` \| `rejected` \| `cancelled` |  | `draft` | See Lifecycle. |
| `submittedAt` | date |  |  | When it was sent. |
| `closedAt` | date |  |  | When it was closed. |
| `previousRequestId` | id of [StudentServiceRequestModel](../StudentServiceRequest/README.md) |  |  | The earlier, closed request it follows. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `related`

The record it is about.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `subjectType` | `HousingAllocationModel` \| `StudentTermRegistrationModel` \| `CourseOfferingModel` \| `StudentInvoiceModel` |  |  | Name of its model. |
| `subjectId` | id of the model named in `related.subjectType` |  |  | Its id. |

### `messages[]`

The conversation, oldest first.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `text` | text |  |  | Message. |
| `attachmentPaths[]` | list of: text |  |  | Paths of private files. |
| `visibility` | `student` \| `staff` |  | `student` | `student` = both can read it, `staff` = internal note. |
| `sentBy` | id of [UserModel](../User/README.md) |  |  | Who wrote it. |
| `sentAt` | date |  |  | When. |

### `resolution`

The result.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `outcome` | `completed` \| `partly_completed` \| `not_possible` |  |  | Result. |
| `note` | Amharic + English text |  |  | Explanation. |
| `resolvedAt` | date |  |  | When. |
| `resolvedBy` | id of [UserModel](../User/README.md) |  |  | Who. |

## Lifecycle

| Status | Meaning |
| --- | --- |
| `draft` | Being written |
| `submitted` | Waiting for the office |
| `in_progress` | Being handled |
| `waiting_for_student` | The office needs an answer; then back to `in_progress` |
| `resolved` | Finished; see `resolution` |
| `rejected` | Refused |
| `cancelled` | Stopped |

A closed request is not reopened. Send a new one with `previousRequestId`.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `requestNumber` | **Unique**, only when `requestNumber` is set | Numbers do not repeat. |
| `tenantId`, `studentId`, `status`, `submittedAt` | Lookup | A student's requests, newest first. |
| `tenantId`, `handlingUnitId`, `status`, `dueAt` | Lookup | An office's inbox, most urgent date first. |
| `tenantId`, `assignedPositionId`, `status` | Lookup | One staff member's work. |
| `tenantId`, `serviceType`, `status` | Lookup | Requests of one kind. |
| `tenantId`, `related.subjectType`, `related.subjectId` | Lookup | Requests about one record. |
| `tenantId`, `workflowInstanceId` | **Unique**, only when `workflowInstanceId` is set | One approval belongs to one request. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `studentId` | [StudentModel](../Student/README.md) |
| `enrollmentId` | [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |
| `handlingUnitId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `assignedPositionId` | [UserPositionModel](../UserPosition/README.md) |
| `messages[].sentBy` | [UserModel](../User/README.md) |
| `formSubmissionId` | [FormSubmissionModel](../FormSubmission/README.md) |
| `workflowDefinitionId` | [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |
| `workflowInstanceId` | [WorkflowInstanceModel](../WorkflowInstance/README.md) |
| `resolution.resolvedBy` | [UserModel](../User/README.md) |
| `previousRequestId` | [StudentServiceRequestModel](../StudentServiceRequest/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [StudentServiceRequestModel](../StudentServiceRequest/README.md) | `previousRequestId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Remove `staff` messages before sending the request to a student. The schema does not hide them.
- Leave and withdrawal must also change the status of StudentProgramEnrollment, in the same transaction.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 13 housing and student services](../designs/BATCH_13_HOUSING_AND_STUDENT_SERVICES.md)
