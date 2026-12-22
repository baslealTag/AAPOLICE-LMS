# ProgramPathwayModel

One allowed move between two programs, inside one pathway version. Example: Engineering → Mechanical Engineering.

## Who uses it and when

- **The academic office** adds the moves while the version is a draft.
- **PathwayChoiceWindow** offers some of them to students.
- **StudentProgramPlacement** stores which move a student made.

## Example

Version 2 for "Engineering" has three records:
```text
Engineering → Mechanical Engineering
Engineering → Electrical Engineering
Engineering → Civil Engineering
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university. |
| `versionId` | id of [ProgramPathwayVersionModel](../ProgramPathwayVersion/README.md) |  |  | The pathway version it belongs to. |
| `fromProgramId` | id of [ProgramModel](../Program/README.md) |  |  | Program the student leaves. |
| `toProgramId` | id of [ProgramModel](../Program/README.md) |  |  | Program the student enters. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `versionId`, `fromProgramId`, `toProgramId` | **Unique** | The same move is listed once per version. |
| `tenantId`, `versionId`, `fromProgramId` | Lookup | Makes it fast to find records by `versionId`, `fromProgramId`. |
| `tenantId`, `versionId`, `toProgramId` | Lookup | Makes it fast to find records by `versionId`, `toProgramId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `versionId` | [ProgramPathwayVersionModel](../ProgramPathwayVersion/README.md) |
| `fromProgramId` | [ProgramModel](../Program/README.md) |
| `toProgramId` | [ProgramModel](../Program/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [PathwayChoiceWindowModel](../PathwayChoiceWindow/README.md) | `options[].pathwayId` |
| [StudentProgramPlacementModel](../StudentProgramPlacement/README.md) | `pathwayId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- `fromProgramId` must equal the version's `decisionProgramId`.
- The two programs must differ.
- Do not change it after the version is published.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
