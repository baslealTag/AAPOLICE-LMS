# ProgramPathwayVersionModel

The published set of rules for **one decision point**: students now in program X may move to these programs. A new version is made when the allowed moves change.

## Who uses it and when

- **The academic office** drafts and publishes it.
- **PathwayChoiceWindow** is built on one published version.
- **ProgramPathway** rows list its allowed moves.

## Example

```text
entryProgramId: Engineering    decisionProgramId: Engineering             → choosing a major
entryProgramId: Engineering    decisionProgramId: Electrical Engineering  → choosing a specialization
```
These are two separate version families, each numbered from 1.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university. |
| `entryProgramId` | id of [ProgramModel](../Program/README.md) |  |  | Program the student was admitted to. |
| `decisionProgramId` | id of [ProgramModel](../Program/README.md) |  |  | Program the student is in when choosing. |
| `version` | number |  | `1` | Version number for this entry and decision pair. |
| `supersedesVersionId` | id of [ProgramPathwayVersionModel](../ProgramPathwayVersion/README.md) |  |  | The version this one replaces. |
| `validFrom` | date |  |  | Decisions made from this date use it. |
| `validUntil` | date |  |  | When it stops applying to new decisions. |
| `status` | `draft` \| `published` \| `retired` |  | `draft` | `draft`, `published` or `retired`. |
| `publishedAt` | date |  |  | When it was published. |
| `retiredAt` | date |  |  | When it was retired. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Lifecycle

`draft` (moves can be edited) → `published` (frozen) → `retired`. Retired versions stay, because placements refer to their moves.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `entryProgramId`, `decisionProgramId`, `version` | **Unique** | A version number is used once per decision point. |
| `tenantId`, `entryProgramId`, `decisionProgramId`, `status`, `validFrom` | Lookup | The version in force for a decision point. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `entryProgramId` | [ProgramModel](../Program/README.md) |
| `decisionProgramId` | [ProgramModel](../Program/README.md) |
| `supersedesVersionId` | [ProgramPathwayVersionModel](../ProgramPathwayVersion/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [ProgramPathwayVersionModel](../ProgramPathwayVersion/README.md) | `supersedesVersionId` |
| [ProgramPathwayModel](../ProgramPathway/README.md) | `versionId` |
| [PathwayChoiceWindowModel](../PathwayChoiceWindow/README.md) | `pathwayVersionId` |
| [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) | `pathwayVersionId` |
| [InitialStudentRegistrationModel](../InitialStudentRegistration/README.md) | `placement.pathwayVersionId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Each ProgramPathway in it must start from `decisionProgramId`.
- Do not allow loops, or a program leading to itself.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
