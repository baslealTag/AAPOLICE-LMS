# WorkflowTaskModel

**Purpose:** One step of a workflow instance waiting for, or holding, an approver's decision.

## Example

Step 1 of Abebe's add/drop approval: `orgunitId` → Mechanical Department, `status: "approved"`, `decidedBy` → Dr. Hana.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `instanceId` | WorkflowInstanceModel |
| `orgunitId` | OrganizationUnitModel |
| `assignedMembershipId` | TenantMembershipModel |
| `assignedPositionId` | UserPositionModel |
| `decidedBy` | UserModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Embedded ids (no `ref`)

These ObjectId fields have no `ref`, so Mongoose `populate` does not work on them. Most hold the `_id` of an item inside another document's array (load that document and find the item by id). `CONFUSING_FIELDS.md` explains each one.

- `reviewGroupId`

### Pointed to by

No other model points to this one.

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
