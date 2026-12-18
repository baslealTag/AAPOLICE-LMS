# StudentCourseRegistrationModel

**Purpose:** One actual enrolled course attempt of a student in one offering.

## Example

Abebe is enrolled in MATH201 section A (`courseOfferingId`) for T1, attempt 1, giving 4 credits to his Mechanical enrollment in `creditApplications`.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `studentId` | StudentModel |
| `courseOfferingId` | CourseOfferingModel |
| `courseId` | CourseModel |
| `courseVersionId` | CourseVersionModel |
| `academicTermId` | AcademicTermModel |
| `classGroupId` | StudentClassGroupModel |
| `creditApplications[].enrollmentId` | StudentProgramEnrollmentModel |
| `creditApplications[].termRegistrationId` | StudentTermRegistrationModel |
| `creditApplications[].curriculumVersionId` | CurriculumVersionModel |
| `sourceRequestId` | CourseSelectionRequestModel |
| `droppedByRequestId` | CourseSelectionRequestModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `importBatchId` (The import that created the record (only for imported records).); `createdBy` (The user who created the record.)

### Embedded ids (no `ref`)

These ObjectId fields have no `ref`, so Mongoose `populate` does not work on them. Most hold the `_id` of an item inside another document's array (load that document and find the item by id). `CONFUSING_FIELDS.md` explains each one.

- `creditApplications[].requirementId`

### Pointed to by

| Model | Field |
| --- | --- |
| IssuedDocumentModel | `registrationSlip.courses[].studentCourseRegistrationId` |
| CourseSelectionRequestModel | `additions[].studentCourseRegistrationId` |
| CourseSelectionRequestModel | `removals[].studentCourseRegistrationId` |
| CourseSelectionRequestModel | `resultingLoad[].studentCourseRegistrationId` |
| AttendanceRecordModel | `studentCourseRegistrationId` |
| StudentAssessmentAssignmentModel | `studentCourseRegistrationId` |
| AssessmentAttemptModel | `studentCourseRegistrationId` |
| AssessmentResultModel | `studentCourseRegistrationId` |
| CourseResultModel | `studentCourseRegistrationId` |

## Course attempts (`attemptNumber`)

A course attempt is one time a student takes a course in a term. Each StudentCourseRegistration is one attempt.

| Term | Record | `attemptNumber` | Outcome |
| --- | --- | --- | --- |
| 2025 T1 | MATH201 section A | 1 | Fails (F) |
| 2026 T1 | MATH201 section B | 2 | Added again with an `add` request, passes (B) |

Two separate records, each with its own section, attendance, assessments and CourseResult. The F is never overwritten.

**Why it matters**
- GPA: the policy's `gpaRules.repeatHandling` decides which attempts count (`latest`, `highest` or `all`).
- Transcript: repeated courses can be marked and every attempt shown.
- Limits such as "a course may be taken at most 3 times" count attempts.

**Rules**
- It counts the Course (`courseId`), not the section or version. Retaking MATH201 in another section, or after it became v4, is still attempt 2.
- A course dropped during add/drop does not use up a number: it gets `current: "no"`, and the unique index only checks `current: "yes"` records. A `withdrawn` course (after the deadline, W) does count.
- It is not a quiz attempt. `AssessmentAttempt` is one try at a quiz or exam.
- The system sets it: count this student's earlier counting records for the same `courseId`, plus 1.

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
