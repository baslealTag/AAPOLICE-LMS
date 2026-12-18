# TimetableEntryModel

**Purpose:** A weekly time slot of an offering (day, start and end minute, room).

## Example

MATH201 A: Monday 08:30–10:00 (`startMinute: 510`, `endMinute: 600`) in B-201. Each Monday's ClassSession is created from this entry.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `academicTermId` | AcademicTermModel |
| `courseOfferingId` | CourseOfferingModel |
| `classGroupIds[]` | StudentClassGroupModel |
| `teachingAssignmentIds[]` | TeachingAssignmentModel |
| `learningSpaceId` | LearningSpaceModel |
| `previousEntryId` | TimetableEntryModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| TimetableEntryModel | `previousEntryId` |
| ClassSessionModel | `timetableEntryId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
