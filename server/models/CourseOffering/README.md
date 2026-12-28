# CourseOfferingModel

One course taught in one term to one section, for example "MATH201, Semester 1, Section A, 60 seats". Students register for offerings, not for courses.

## Who uses it and when

- **The department** plans offerings before the term.
- **Registration** enrolls students and guards the seat limit.
- **Teaching assignments, the timetable, the e-learning course and results** all belong to an offering.

## Example

```js
{ code: "math201-a", academicTermId: s1_2026, courseId: math201, courseVersionId: math201v3,
  offeringUnitId: mathematicsDept, sectionLabel: "A", classGroupIds: [mechY2A], capacity: 60, enrolledCount: 57,
  curriculumRequirements: [ { curriculumVersionId: mech2026, requirementId: math201InMech } ], status: "open" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `code` | text (lowercased) |  |  | Short name, unique in the term. |
| `academicTermId` | id of [AcademicTermModel](../AcademicTerm/README.md) |  |  | The term. |
| `courseId` | id of [CourseModel](../Course/README.md) |  |  | The course. Copied from the version for easy searching. |
| `courseVersionId` | id of [CourseVersionModel](../CourseVersion/README.md) |  |  | Exact content taught. |
| `offeringUnitId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Department that teaches it. |
| `campusId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Campus. |
| `studyModeId` | id of [StudyModeModel](../StudyMode/README.md) |  |  | Study mode, such as regular or evening. |
| `sectionLabel` | text |  |  | Section, such as A. |
| `deliveryMode` | `in_person` \| `online` \| `blended` |  | `in_person` | How it is taught. |
| `classGroupIds[]` | list of: id of [StudentClassGroupModel](../StudentClassGroup/README.md) |  |  | Classes it is **planned for**. |
| `curriculumRequirements[]` | list of objects, see below |  |  | Which curriculum requirements this course fulfils. |
| `capacity` | number |  |  | Number of seats. Empty means unlimited. |
| `enrolledCount` | number |  | `0` | Seats taken. Changed only by the registration service. |
| `startDate` | date |  |  | First day, if different from the term. |
| `endDate` | date |  |  | Last day, if different from the term. |
| `status` | `planned` \| `open` \| `closed` \| `in_progress` \| `completed` \| `cancelled` |  | `planned` | See Lifecycle. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `curriculumRequirements[]`

Which curriculum requirements this course fulfils.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `curriculumVersionId` | id of [CurriculumVersionModel](../CurriculumVersion/README.md) |  |  | The curriculum. |
| `requirementId` | id (no `ref`) |  |  | An item in that curriculum's `requirements[]`. |

## Lifecycle

| Status | Meaning |
| --- | --- |
| `planned` | Being prepared |
| `open` | Students can register |
| `closed` | Registration ended or full |
| `in_progress` | Being taught |
| `completed` | Finished |
| `cancelled` | Not taking place |

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `academicTermId`, `code` | **Unique** | An offering code is used once per term. |
| `tenantId`, `academicTermId`, `courseVersionId`, `campusId`, `studyModeId`, `sectionLabel` | **Unique** | The same section cannot be created twice. |
| `tenantId`, `academicTermId`, `classGroupIds`, `status` | Lookup | Courses planned for a class: its normal load. |
| `tenantId`, `academicTermId`, `offeringUnitId`, `status` | Lookup | What a department teaches this term. |
| `tenantId`, `courseId`, `academicTermId` | Lookup | When a course was taught. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `academicTermId` | [AcademicTermModel](../AcademicTerm/README.md) |
| `courseId` | [CourseModel](../Course/README.md) |
| `courseVersionId` | [CourseVersionModel](../CourseVersion/README.md) |
| `offeringUnitId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `campusId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `studyModeId` | [StudyModeModel](../StudyMode/README.md) |
| `classGroupIds[]` | [StudentClassGroupModel](../StudentClassGroup/README.md) |
| `curriculumRequirements[].curriculumVersionId` | [CurriculumVersionModel](../CurriculumVersion/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Ids without a `ref`** (`populate` does not work on these; the field tables say what each one identifies): `curriculumRequirements[].requirementId`.

**Pointed to by**

| Model | Field |
| --- | --- |
| [TeachingAssignmentModel](../TeachingAssignment/README.md) | `courseOfferingId` |
| [CourseSelectionRequestModel](../CourseSelectionRequest/README.md) | `additions[].courseOfferingId` |
| [CourseSelectionRequestModel](../CourseSelectionRequest/README.md) | `removals[].courseOfferingId` |
| [CourseSelectionRequestModel](../CourseSelectionRequest/README.md) | `resultingLoad[].courseOfferingId` |
| [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) | `courseOfferingId` |
| [TimetableEntryModel](../TimetableEntry/README.md) | `courseOfferingId` |
| [ClassSessionModel](../ClassSession/README.md) | `courseOfferingId` |
| [AttendanceRecordModel](../AttendanceRecord/README.md) | `courseOfferingId` |
| [ELearningCourseModel](../ELearningCourse/README.md) | `courseOfferingId` |
| [CourseTeachingPlanModel](../CourseTeachingPlan/README.md) | `courseOfferingId` |
| [CourseLearningMaterialModel](../CourseLearningMaterial/README.md) | `courseOfferingId` |
| [AssessmentSchemeVersionModel](../AssessmentSchemeVersion/README.md) | `courseOfferingId` |
| [AssessmentModel](../Assessment/README.md) | `courseOfferingId` |
| [StudentAssessmentAssignmentModel](../StudentAssessmentAssignment/README.md) | `courseOfferingId` |
| [CourseResultModel](../CourseResult/README.md) | `courseOfferingId` |
| [GradeReportSubmissionModel](../GradeReportSubmission/README.md) | `courseOfferingId` |
| [GradeChangeRequestModel](../GradeChangeRequest/README.md) | `courseOfferingId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Raise `enrolledCount` only if it is below `capacity`, in the same transaction as the course registration.
- `courseVersionId` must belong to `courseId`.
- `academicTermId` and `offeringUnitId` must be set before grades are sent. The grade sheet copies both and cannot be saved without them.
- When cancelling, deal with the students already registered.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Why one row per section](WHY_ONE_ROW_PER_SECTION.md)
- [Batch 05 course delivery and advising](../designs/BATCH_05_COURSE_DELIVERY_AND_ADVISING.md)
