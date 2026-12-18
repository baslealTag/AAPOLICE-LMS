# CMSContentModel

**Purpose:** A page, announcement, news item or FAQ shown on the portal, with revisions.

## Example

Announcement `registration-open` revision 2 is published to `audience: "students"` by the registrar; if approval is needed it points to a WorkflowInstance.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `organizationUnitId` | OrganizationUnitModel |
| `workflowInstanceId` | WorkflowInstanceModel |
| `publishedBy` | UserModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Pointed to by

No other model points to this one.

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
