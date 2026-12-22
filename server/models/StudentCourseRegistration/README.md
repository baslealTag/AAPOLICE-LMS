# StudentCourseRegistrationModel

A student really enrolled in one section of a course. Attendance, exams and the final grade are all tied to this record.

## Who uses it and when

- **The registration service** creates it when a registration is finalized or a request is applied.
- **Instructors** get their class list from it.
- **Attendance, assessments and CourseResult** point to it.

## Example

```js
{ studentId: abebeStudent, courseOfferingId: math201A, courseId: math201, courseVersionId: math201v3, academicTermId: s1_2026,
  attemptNumber: 1, source: "normal", status: "enrolled", current: "yes",
  creditApplications: [ { enrollmentId: abebeBsc, termRegistrationId: abebeS1, curriculumVersionId: mech2026,
                          requirementId: math201InMech, credits: 4, status: "applied" } ] }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `studentId` | id of [StudentModel](../Student/README.md) |  |  | The student. |
| `courseOfferingId` | id of [CourseOfferingModel](../CourseOffering/README.md) |  |  | The section. |
| `courseId` | id of [CourseModel](../Course/README.md) |  |  | The course, copied from the offering. |
| `courseVersionId` | id of [CourseVersionModel](../CourseVersion/README.md) |  |  | The course content, copied from the offering. |
| `academicTermId` | id of [AcademicTermModel](../AcademicTerm/README.md) |  |  | The term, copied from the offering. |
| `classGroupId` | id of [StudentClassGroupModel](../StudentClassGroup/README.md) |  |  | The class the student attends with. |
| `attemptNumber` | number |  | `1` | 1 = first time taking this course, 2 = repeating it, and so on. |
| `creditApplications[]` | list of objects, see below |  |  | Which programs the course counts for. |
| `source` | `normal` \| `custom` \| `add` \| `administrative` \| `import` |  |  | How the student got into the course. |
| `sourceRequestId` | id of [CourseSelectionRequestModel](../CourseSelectionRequest/README.md) |  |  | The request that added it, for `custom` and `add`. |
| `status` | `enrolled` \| `dropped` \| `withdrawn` \| `completed` \| `cancelled` |  | `enrolled` | See Lifecycle. |
| `enrolledAt` | date |  |  | When enrolled. |
| `droppedAt` | date |  |  | When dropped. |
| `withdrawnAt` | date |  |  | When withdrawn. |
| `droppedByRequestId` | id of [CourseSelectionRequestModel](../CourseSelectionRequest/README.md) |  |  | The request that dropped it. |
| `current` | `yes` \| `no` |  | `yes` | `no` once it was dropped, cancelled or replaced. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `creditApplications[]`

Which programs the course counts for. Normally one entry; two for a student in two programs.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `enrollmentId` | id of [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |  |  | The program enrollment. |
| `termRegistrationId` | id of [StudentTermRegistrationModel](../StudentTermRegistration/README.md) |  |  | That program's term registration. |
| `curriculumVersionId` | id of [CurriculumVersionModel](../CurriculumVersion/README.md) |  |  | That program's curriculum. |
| `requirementId` | id (no `ref`) |  |  | Item in that curriculum's `requirements[]` it fulfils. |
| `credits` | number |  |  | Credits this program gives. |
| `status` | `applied` \| `removed` |  | `applied` | `applied` = counts, `removed` = no longer counts for that program. |

## Lifecycle

| Status | Meaning | Usually `current` |
| --- | --- | --- |
| `enrolled` | Taking the course | `yes` |
| `completed` | Course finished | `yes` |
| `withdrawn` | Left after the add/drop period, normally graded W | `yes` |
| `dropped` | Removed during add/drop, leaves no grade | `no` |
| `cancelled` | Registration undone | `no` |

Records are never deleted. Adding a dropped course again creates a new record.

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

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `studentId`, `courseOfferingId` | **Unique**, only when `current` is `yes` | A student is in a section once. |
| `tenantId`, `courseOfferingId`, `status` | Lookup | The class list. |
| `tenantId`, `studentId`, `academicTermId`, `status` | Lookup | A student's courses in a term. |
| `tenantId`, `creditApplications.enrollmentId`, `academicTermId` | Lookup | Courses counting for one program. |
| `tenantId`, `studentId`, `courseId`, `attemptNumber` | **Unique**, only when `current` is `yes` and `studentId` is set and `courseId` is set | Each attempt at a course has its own number. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `studentId` | [StudentModel](../Student/README.md) |
| `courseOfferingId` | [CourseOfferingModel](../CourseOffering/README.md) |
| `courseId` | [CourseModel](../Course/README.md) |
| `courseVersionId` | [CourseVersionModel](../CourseVersion/README.md) |
| `academicTermId` | [AcademicTermModel](../AcademicTerm/README.md) |
| `classGroupId` | [StudentClassGroupModel](../StudentClassGroup/README.md) |
| `creditApplications[].enrollmentId` | [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |
| `creditApplications[].termRegistrationId` | [StudentTermRegistrationModel](../StudentTermRegistration/README.md) |
| `creditApplications[].curriculumVersionId` | [CurriculumVersionModel](../CurriculumVersion/README.md) |
| `sourceRequestId` | [CourseSelectionRequestModel](../CourseSelectionRequest/README.md) |
| `droppedByRequestId` | [CourseSelectionRequestModel](../CourseSelectionRequest/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Ids without a `ref`** (`populate` does not work on these; the field tables say what each one identifies): `creditApplications[].requirementId`.

**Pointed to by**

| Model | Field |
| --- | --- |
| [IssuedDocumentModel](../IssuedDocument/README.md) | `registrationSlip.courses[].studentCourseRegistrationId` |
| [CourseSelectionRequestModel](../CourseSelectionRequest/README.md) | `additions[].studentCourseRegistrationId` |
| [CourseSelectionRequestModel](../CourseSelectionRequest/README.md) | `removals[].studentCourseRegistrationId` |
| [CourseSelectionRequestModel](../CourseSelectionRequest/README.md) | `resultingLoad[].studentCourseRegistrationId` |
| [AttendanceRecordModel](../AttendanceRecord/README.md) | `studentCourseRegistrationId` |
| [StudentAssessmentAssignmentModel](../StudentAssessmentAssignment/README.md) | `studentCourseRegistrationId` |
| [AssessmentAttemptModel](../AssessmentAttempt/README.md) | `studentCourseRegistrationId` |
| [AssessmentResultModel](../AssessmentResult/README.md) | `studentCourseRegistrationId` |
| [CourseResultModel](../CourseResult/README.md) | `studentCourseRegistrationId` |
| [GradeReportSubmissionModel](../GradeReportSubmission/README.md) | `entries[].studentCourseRegistrationId` |
| [GradeChangeRequestModel](../GradeChangeRequest/README.md) | `studentCourseRegistrationId` |
| [StudentInvoiceModel](../StudentInvoice/README.md) | `lines[].studentCourseRegistrationId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Create it only after approval, and raise `CourseOffering.enrolledCount` in the same transaction. Dropping lowers it.
- Credits come from the student's own curriculum, not from the course.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 06 term registration and add drop](../designs/BATCH_06_TERM_REGISTRATION_AND_ADD_DROP.md)
