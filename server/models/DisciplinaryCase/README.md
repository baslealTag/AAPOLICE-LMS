# DisciplinaryCaseModel

One accusation of misconduct against one student: what happened, the hearing, the committee's decision and any appeal.

It is not part of [StudentAcademicStanding](../StudentAcademicStanding/README.md), which is about grades at the end of a term. Misconduct can happen on any day, also to a student with good grades.

## Who uses it and when

- **Staff** report the case.
- **The discipline committee** hears the student and decides.
- **The office where the student works** confirms the hours, when the punishment is community service.
- **The student** may appeal.
- **Readmission** reads it when a suspended student wants to come back.

## Example

```js
{ caseNumber: "DIS-2026-0031", studentId: abebeStudent, category: "violence", occurredAt: "2026-11-10",
  hearing: { heldAt: "2026-11-14" },
  decision: { outcome: "suspended", minimumTermsOut: 4, termId: s1_2026, termCounts: "yes", decidedAt: "2026-11-15" },
  status: "closed" }
```
Abebe is suspended for two years in the middle of Semester 1, 2026. That semester counts, so he is out for both semesters of 2026 and 2027 and may return in Semester 1, 2028.

```js
{ caseNumber: "DIS-2026-0032", studentId: saraStudent, category: "property_damage",
  decision: { outcome: "community_service",
    communityService: { task: { en: "Help in the library", am: "በቤተ መጻሕፍት ማገዝ" }, hours: 40, dueAt: "2027-01-30", supervisingUnitId: library } },
  communityServiceProgress: { status: "pending", hoursDone: 12 }, status: "closed" }
```
Sara is not suspended. She keeps studying and works 40 hours in the library.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `caseNumber` | text |  |  | Number people use. Given by the system. Its look is set in [RecordNumberFormatModel](../RecordNumberFormat/README.md). |
| `studentId` | id of [StudentModel](../Student/README.md) | yes |  | The accused student. The case covers all their programs. |
| `category` | `cheating` \| `violence` \| `harassment` \| `theft` \| `property_damage` \| `substance_abuse` \| `forgery` \| `community_service_not_done` \| `other` | yes |  | Kind of misconduct. |
| `previousCaseId` | id of [DisciplinaryCaseModel](../DisciplinaryCase/README.md) | for `community_service_not_done` |  | The case whose work was not done. |
| `description` | Amharic + English text |  |  | The accusation, **shown to the student**. |
| `internalNote` | text (hidden from queries by default) |  |  | Note for staff. **Hidden** from normal queries. |
| `occurredAt` | date |  |  | When it happened. |
| `reportedAt` | date |  |  | When it was reported. |
| `reportedBy` | id of [UserModel](../User/README.md) |  |  | Who reported it. |
| `attachmentEvidence[]` | list of: text |  |  | Paths of private evidence files. |
| `handlingUnitId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Office or college whose committee hears the case. |
| `hearing` | object, see below |  |  | The student's hearing. |
| `workflowDefinitionId` | id of [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |  |  | Approval route used. |
| `workflowInstanceId` | id of [WorkflowInstanceModel](../WorkflowInstance/README.md) |  |  | The running approval. |
| `decision` | object, see below |  |  | The decision in force. |
| `appeal` | object, see below |  |  | The student's appeal. |
| `communityServiceProgress` | object, see below |  |  | Work done so far. Empty when no work was ordered. |
| `status` | `reported` \| `under_review` \| `decided` \| `appealed` \| `closed` \| `cancelled` |  | `reported` | See Lifecycle. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `hearing`

The student's hearing.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `heldAt` | date |  |  | When. |
| `studentStatement` | Amharic + English text |  |  | What the student said. |
| `minutesPath` | text |  |  | Path of the private minutes file. |

### `decision`

The decision in force.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `outcome` | `no_violation` \| `warning` \| `community_service` \| `suspended` \| `expelled` |  |  | `community_service` = keeps studying and does the work. `suspended` = may come back. `expelled` = may not. |
| `minimumTermsOut` | number, 1 or more | for `suspended` |  | Regular terms the student must stay out. |
| `termId` | id of [AcademicTermModel](../AcademicTerm/README.md) | for `suspended` |  | Latest regular term that had begun at the decision. |
| `termCounts` | `yes` \| `no` | for `suspended` |  | Is that term the first one out? `no` = counting starts with the next one. |
| `communityService` | object, see below | for `community_service` |  | Work the student must do. May also be added to `warning` or `suspended`. |
| `decidedAt` | date |  |  | When. |
| `decidedBy` | id of [UserModel](../User/README.md) |  |  | Who. |
| `note` | Amharic + English text |  |  | Explanation for the student. |

### `decision.communityService`

Work the student must do.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `task` | Amharic + English text | yes, both |  | What to do, **shown to the student**. |
| `hours` | number, 1 or more | yes |  | Hours of work. |
| `dueAt` | date | yes |  | Last day to finish. |
| `supervisingUnitId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Office where the student works and that confirms the hours. |

### `appeal`

The student's appeal.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `deadlineAt` | date |  |  | Last day to appeal. |
| `submittedAt` | date |  |  | When it was sent. |
| `reason` | Amharic + English text |  |  | What the student says. |
| `outcome` | `upheld` \| `changed` |  |  | `upheld` = the decision stays. |
| `decidedAt` | date |  |  | When. |
| `decidedBy` | id of [UserModel](../User/README.md) |  |  | Who. |
| `note` | Amharic + English text |  |  | Explanation. |
| `previousDecision` | object with the fields of `decision` |  |  | For `changed`: the decision that was replaced. |

### `communityServiceProgress`

Work done so far.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `status` | `pending` \| `completed` \| `not_done` \| `cancelled` |  | `pending` | `not_done` = the last day passed. `cancelled` = an appeal removed the work. |
| `hoursDone` | number, 0 or more |  | `0` | Hours confirmed so far. |
| `confirmedAt` | date |  |  | Last confirmation. |
| `confirmedBy` | id of [UserModel](../User/README.md) |  |  | Who confirmed. |
| `note` | Amharic + English text |  |  | Remark. |

## Lifecycle

`reported` → `under_review` → `decided` → `closed`, or `decided` → `appealed` → `closed`. `cancelled` when it was reported by mistake or taken back before a decision.

`closed` means the decision is final. Community service may still be going on; see `communityServiceProgress.status`.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `caseNumber` | **Unique**, only when `caseNumber` is set | Each case number exists once. |
| `tenantId`, `studentId`, `status` | Lookup | A student's cases. |
| `tenantId`, `handlingUnitId`, `status` | Lookup | Cases of an office. |
| `tenantId`, `communityServiceProgress.status`, `decision.communityService.dueAt` | Lookup | Work that is waiting or late. |
| `tenantId`, `workflowInstanceId` | **Unique**, only when `workflowInstanceId` is set | One approval belongs to one case. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `studentId` | [StudentModel](../Student/README.md) |
| `previousCaseId` | [DisciplinaryCaseModel](../DisciplinaryCase/README.md) |
| `reportedBy` | [UserModel](../User/README.md) |
| `handlingUnitId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `workflowDefinitionId` | [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |
| `workflowInstanceId` | [WorkflowInstanceModel](../WorkflowInstance/README.md) |
| `decision.termId` | [AcademicTermModel](../AcademicTerm/README.md) |
| `decision.communityService.supervisingUnitId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `decision.decidedBy` | [UserModel](../User/README.md) |
| `appeal.decidedBy` | [UserModel](../User/README.md) |
| `appeal.previousDecision.termId` | [AcademicTermModel](../AcademicTerm/README.md) |
| `appeal.previousDecision.communityService.supervisingUnitId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `appeal.previousDecision.decidedBy` | [UserModel](../User/README.md) |
| `communityServiceProgress.confirmedBy` | [UserModel](../User/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [StudentHoldModel](../StudentHold/README.md) | `source.subjectId` |
| [ReadmissionRequestModel](../ReadmissionRequest/README.md) | `disciplinaryCaseId` |
| [DisciplinaryCaseModel](../DisciplinaryCase/README.md) | `previousCaseId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Hold the hearing before the decision.
- `community_service` places no hold and changes no enrollment. The student goes on registering and studying.
- When a decision orders community service, create `communityServiceProgress`. It is `completed` only when `hoursDone` reaches `hours`.
- When the work is `not_done`, do not change this decision. Open a new case with `category: "community_service_not_done"` and `previousCaseId`, so the student is heard again before a harder punishment.
- `communityService` does not fit `no_violation` or `expelled`.
- The previous case belongs to the same student.
- `suspended` and `expelled` do these things in one transaction:
  - place a `disciplinary` [StudentHold](../StudentHold/README.md) on all programs;
  - set each open StudentProgramEnrollment to `suspended` or `withdrawn`;
  - when the student leaves during a term, set its StudentTermRegistration and StudentCourseRegistrations to `withdrawn`, and end the HousingAllocation. Finance records meals and allowances for every `registered` term registration, so they would go on otherwise.
- The hold blocks at least `term_registration`, `course_selection` and `add_drop`, and has **no** `effectiveUntil`: an approved readmission releases it, not a date.
- When an appeal changes the decision, copy the old one to `appeal.previousDecision` first, then correct the hold and the enrollments. Set the progress to `cancelled` when the new decision has no work, or create it when it has.
- Refuse every readmission of a student with an `expelled` decision in force, whatever its `basis`.
- Only the committee and the people who handle the case may read it.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 10 standing credits and graduation](../designs/BATCH_10_STANDING_CREDITS_AND_GRADUATION.md)
