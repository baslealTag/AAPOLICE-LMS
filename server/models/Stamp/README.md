# StampModel

**Purpose:** A stamp image uploaded by an organization or one of its units, used on letters, attachments or other documents.

## Example

The Registrar office (`orgType: "unit"`, `organizationUnitId` → Registrar) uploads its letter stamp. When a transcript is issued, a copy goes into IssuedDocument `stamps[]` with `stampId`.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `organizationId` | OrganizationModel |
| `organizationUnitId` | OrganizationUnitModel |

Standard links: `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| IssuedDocumentModel | `stamps[].stampId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
