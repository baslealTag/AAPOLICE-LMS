# OrganizationUnitTypeModel

**Purpose:** A type of organization unit (Campus, College, Department...) and which parent types it may sit under.

## Example

Type "Department" has `allowedParentTypeIds` → [College]. Unit "Mechanical Engineering" uses `typeId` → Department.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `allowedParentTypeIds[]` | OrganizationUnitTypeModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| OrganizationUnitTypeModel | `allowedParentTypeIds[]` |
| OrganizationUnitModel | `typeId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
