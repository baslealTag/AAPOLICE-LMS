# StudentProgramPlacementModel

One stage in a student's path inside an enrollment. Example: first "Engineering, common", then "Mechanical Engineering". Each stage has its own curriculum and academic rules.

## Who uses it and when

- **Initial registration** creates the first placement.
- **The service carrying out an approved choice** closes the old placement and opens the next.
- **Term registration** reads the active placement to know which curriculum applies.

## Example

| Placement | Curriculum | From | Until | Status |
| --- | --- | --- | --- | --- |
| 1 | Engineering (common) 2026 | 2026-09-11 | 2027-08-31 | `progressed` |
| 2 | Mechanical 2026 | 2027-09-11 | | `active` |

Both belong to one enrollment. Placement 2 has `previousPlacementId` → 1 and `pathwayId` → Engineering to Mechanical.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university. |
| `enrollmentId` | id of [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |  |  | The enrollment this stage belongs to. |
| `curriculumVersionId` | id of [CurriculumVersionModel](../CurriculumVersion/README.md) |  |  | Curriculum for this stage. It also tells which program the stage is in. |
| `academicPolicyVersionId` | id of [AcademicPolicyVersionModel](../AcademicPolicyVersion/README.md) |  |  | Academic rules for this stage, stored even when unchanged. |
| `previousPlacementId` | id of [StudentProgramPlacementModel](../StudentProgramPlacement/README.md) |  |  | The stage before. Empty for the first. |
| `pathwayId` | id of [ProgramPathwayModel](../ProgramPathway/README.md) |  |  | The allowed move that was used. Empty for the first. |
| `decisionAt` | date |  |  | When the move was approved. |
| `effectiveFrom` | date |  |  | First day in this stage. |
| `effectiveUntil` | date |  |  | End of this stage. Empty while active. |
| `status` | `active` \| `progressed` \| `changed` \| `completed` \| `withdrawn` \| `cancelled` |  | `active` | See Lifecycle. |
| `workflowInstanceId` | id of [WorkflowInstanceModel](../WorkflowInstance/README.md) |  |  | The approval, if there was one. |
| `studentChoiceId` | id of [StudentPathwayChoiceModel](../StudentPathwayChoice/README.md) |  |  | The student's ranked choice that led here, if any. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Lifecycle

| Status | Meaning |
| --- | --- |
| `active` | Current stage |
| `progressed` | Finished; moved on to the next stage |
| `changed` | Left for a different program at the same stage |
| `completed` | Last stage finished |
| `withdrawn` | Student left during it |
| `cancelled` | Entered by mistake or called off |

Close the old placement and open the new one in one transaction, old one first, because only one may be `active`.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `enrollmentId`, `status` | **Unique**, only when `status` is `active` | Only one `active` placement per enrollment. |
| `tenantId`, `enrollmentId`, `effectiveFrom`, `_id` | Lookup | A student's stages in order. |
| `tenantId`, `academicPolicyVersionId`, `status` | Lookup | Placements under a policy version. |
| `tenantId`, `pathwayId` | Lookup | Students who used a given move. |
| `tenantId`, `studentChoiceId` | **Unique**, only when `studentChoiceId` is set | One choice leads to one placement. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `enrollmentId` | [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |
| `curriculumVersionId` | [CurriculumVersionModel](../CurriculumVersion/README.md) |
| `academicPolicyVersionId` | [AcademicPolicyVersionModel](../AcademicPolicyVersion/README.md) |
| `previousPlacementId` | [StudentProgramPlacementModel](../StudentProgramPlacement/README.md) |
| `pathwayId` | [ProgramPathwayModel](../ProgramPathway/README.md) |
| `workflowInstanceId` | [WorkflowInstanceModel](../WorkflowInstance/README.md) |
| `studentChoiceId` | [StudentPathwayChoiceModel](../StudentPathwayChoice/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [StudentProgramPlacementModel](../StudentProgramPlacement/README.md) | `previousPlacementId` |
| [StudentPathwayChoiceModel](../StudentPathwayChoice/README.md) | `currentPlacementId` |
| [ImportRowModel](../ImportRow/README.md) | `result.programPlacementId` |
| [InitialStudentRegistrationModel](../InitialStudentRegistration/README.md) | `result.placementId` |
| [StudentTermRegistrationModel](../StudentTermRegistration/README.md) | `placementId` |
| [StudentAcademicStandingModel](../StudentAcademicStanding/README.md) | `placementId` |
| [GraduationApplicationModel](../GraduationApplication/README.md) | `placementId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- `pathwayId` must start from the previous stage's program and lead to this one's.
- The enrollment stays the same when the placement changes.

## Known gaps in the current code

- There is no `programId` here. To list all students in Mechanical, first find the curriculum versions of that program, then the placements that use them. No index covers `curriculumVersionId`.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
