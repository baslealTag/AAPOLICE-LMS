# AttendanceRecordModel

**Purpose:** One student's attendance in one class session.

## Example

Abebe is `late` 10 minutes in the 2026-09-14 MATH201 session; the record points to the session and to his course registration.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `classSessionId` | ClassSessionModel |
| `studentCourseRegistrationId` | StudentCourseRegistrationModel |
| `studentId` | StudentModel |
| `courseOfferingId` | CourseOfferingModel |
| `excuse.approvedBy` | UserModel |
| `recordedBy` | UserModel |
| `corrections[].changedBy` | UserModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.)

### Pointed to by

No other model points to this one.

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
