# FormDefinitionModel

**Purpose:** One version of a configurable form: its fields, options and limits.

## Example

Form `late_registration_reason` v1 has a text field "reason" and a file field "evidence". A registration window points to it with `formDefinitionId`.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `previousVersionId` | FormDefinitionModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| PathwayChoiceWindowModel | `formDefinitionId` |
| FormDefinitionModel | `previousVersionId` |
| FormSubmissionModel | `definitionId` |
| RegistrationCampaignModel | `windows[].formDefinitionId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
