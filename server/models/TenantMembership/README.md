# TenantMembershipModel

**Purpose:** Says a user belongs to a tenant, and (for students) which Student record they are.

## Example

Abebe's User has a membership at AASTU with `studentId` → his Student. Sessions, notifications and staff access point to the membership.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `userId` | UserModel |
| `studentId` | StudentModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| ActiveSessionModel | `membershipId` |
| NotificationModel | `recipientMembershipId` |
| StaffAccessModel | `membershipId` |
| WorkflowTaskModel | `assignedMembershipId` |
| InitialStudentRegistrationModel | `result.tenantMembershipId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
