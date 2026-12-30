# CourseResultModel

The student's official grade in one course. It is calculated from assessment results, approved with the class grade sheet, and never edited afterwards: a correction creates a new version.

## Who uses it and when

- **The grade service** calculates it from final, marked assessment results.
- **The approval of a GradeReportSubmission** makes it official.
- **Standing, graduation and transcripts** read only approved, current results.

## Example

```js
{ studentCourseRegistrationId: abebeMath201, studentId: abebeStudent, courseOfferingId: math201A,
  componentScores: [ { componentId: quizzes, weightPercent: 20, score: 27, maximum: 30, weightedScore: 18 },
                     { componentId: mid, weightPercent: 30, score: 40, maximum: 50, weightedScore: 24 },
                     { componentId: final, weightPercent: 50, score: 88.8, maximum: 100, weightedScore: 44.4 } ],
  totalScore: 86.4, roundedScore: 86, gradeLabel: "A-", gradePoint: 3.75, isPassing: "yes", countsTowardGpa: "yes",
  version: 1, current: "yes", status: "approved" }
```
Check: 18 + 24 + 44.4 = 86.4.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `studentCourseRegistrationId` | id of [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) | yes |  | The course registration this grade is for. |
| `studentId` | id of [StudentModel](../Student/README.md) | yes |  | The student, copied for searching. |
| `courseOfferingId` | id of [CourseOfferingModel](../CourseOffering/README.md) | yes |  | The section, copied for searching. |
| `courseVersionId` | id of [CourseVersionModel](../CourseVersion/README.md) | yes |  | The course content, copied. |
| `academicTermId` | id of [AcademicTermModel](../AcademicTerm/README.md) | yes |  | The term, copied for searching. |
| `assessmentSchemeVersionId` | id of [AssessmentSchemeVersionModel](../AssessmentSchemeVersion/README.md) | sometimes |  | Grade breakdown used. Required once `status` is past `draft`, except for a special grade or an imported grade. |
| `academicPolicyVersionId` | id of [AcademicPolicyVersionModel](../AcademicPolicyVersion/README.md) | sometimes |  | Academic rules used. Required once `status` is past `draft`. |
| `gradingScaleVersionId` | id of [GradingScaleVersionModel](../GradingScaleVersion/README.md) | sometimes |  | Grading scale used. Required once `status` is past `draft`. |
| `componentScores[]` | list of objects, see below |  |  | Score for each part of the course grade. |
| `totalScore` | number |  |  | Sum of the weighted scores. Out of the grading scale's `maximumScore`. |
| `roundedScore` | number |  |  | The total after rounding. The grade is chosen from this. |
| `gradeBandId` | id (no `ref`) |  |  | Grade band, an item in the scale's `bands[]`. |
| `specialGradeId` | id (no `ref`) |  |  | Special grade such as I or W, an item in the scale's `specialGrades[]`. Used instead of a band. |
| `gradeLabel` | text |  |  | Letter shown, copied. |
| `gradePoint` | number |  |  | Points for GPA, copied. |
| `isPassing` | `yes` \| `no` | sometimes |  | Whether it is a pass, copied. Required once `status` is past `draft`. |
| `countsTowardGpa` | `yes` \| `no` | sometimes |  | Whether it enters the GPA, copied. Required once `status` is past `draft`. |
| `creditApplications[]` | list of objects, see below |  |  | Programs it counts for, copied from the course registration. |
| `version` | number |  | `1` | Version number, starting at 1. |
| `previousResultId` | id of [CourseResultModel](../CourseResult/README.md) |  |  | The version it replaces. |
| `current` | `yes` \| `no` |  | `yes` | `yes` for the newest version. |
| `status` | `draft` \| `calculated` \| `submitted` \| `approved` \| `superseded` |  | `draft` | See Lifecycle. |
| `approvedAt` | date |  |  | When it became official. |
| `approvedBy` | id of [UserModel](../User/README.md) |  |  | Who approved it. |
| `changeReason` | text | sometimes |  | Why this version was made. Required when `version` is above 1. |
| `gradeChangeRequestId` | id of [GradeChangeRequestModel](../GradeChangeRequest/README.md) |  |  | The approved request that created this version. Empty on version 1. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `componentScores[]`

Score for each part of the course grade.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `componentId` | id (no `ref`) |  |  | Part of the grade, an item in the scheme's `components[]`. |
| `weightPercent` | number |  |  | Its share of the final mark, copied. |
| `score` | number |  |  | Marks earned in this part. |
| `maximum` | number |  |  | Most marks possible in this part. |
| `weightedScore` | number |  |  | What the part adds to the total: `score` ÷ `maximum` × `weightPercent`. |
| `contributingResultIds[]` | list of: id of [AssessmentResultModel](../AssessmentResult/README.md) |  |  | Assessment results that were counted. |

### `creditApplications[]`

Programs it counts for, copied from the course registration.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `enrollmentId` | id of [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |  |  | The program enrollment. |
| `curriculumVersionId` | id of [CurriculumVersionModel](../CurriculumVersion/README.md) |  |  | That program's curriculum. |
| `requirementId` | id (no `ref`) |  |  | Item in that curriculum's `requirements[]`. |
| `credits` | number |  |  | Credits this program gives. |

## Lifecycle

| Status | Meaning | Official? |
| --- | --- | --- |
| `draft` | Started | no |
| `calculated` | Computed from the marks | no |
| `submitted` | On a grade sheet waiting for approval | no |
| `approved` | Official | **yes** |
| `superseded` | Replaced by a newer version | no longer |

If the sheet is rejected, the instructor corrects the grades and sends a new sheet. After approval, only a [GradeChangeRequest](../GradeChangeRequest/README.md) can lead to a new version.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `studentCourseRegistrationId` | **Unique**, only when `current` is `yes` | Only one current grade per course registration. |
| `tenantId`, `studentCourseRegistrationId`, `version` | **Unique** | A version number is used once per registration. |
| `tenantId`, `courseOfferingId`, `status` | Lookup | Grades of a section. |
| `tenantId`, `studentId`, `academicTermId`, `status` | Lookup | A student's grades in a term. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `studentCourseRegistrationId` | [StudentCourseRegistrationModel](../StudentCourseRegistration/README.md) |
| `studentId` | [StudentModel](../Student/README.md) |
| `courseOfferingId` | [CourseOfferingModel](../CourseOffering/README.md) |
| `courseVersionId` | [CourseVersionModel](../CourseVersion/README.md) |
| `academicTermId` | [AcademicTermModel](../AcademicTerm/README.md) |
| `assessmentSchemeVersionId` | [AssessmentSchemeVersionModel](../AssessmentSchemeVersion/README.md) |
| `academicPolicyVersionId` | [AcademicPolicyVersionModel](../AcademicPolicyVersion/README.md) |
| `gradingScaleVersionId` | [GradingScaleVersionModel](../GradingScaleVersion/README.md) |
| `componentScores[].contributingResultIds[]` | [AssessmentResultModel](../AssessmentResult/README.md) |
| `creditApplications[].enrollmentId` | [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |
| `creditApplications[].curriculumVersionId` | [CurriculumVersionModel](../CurriculumVersion/README.md) |
| `previousResultId` | [CourseResultModel](../CourseResult/README.md) |
| `approvedBy` | [UserModel](../User/README.md) |
| `gradeChangeRequestId` | [GradeChangeRequestModel](../GradeChangeRequest/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Ids without a `ref`** (`populate` does not work on these; the field tables say what each one identifies): `componentScores[].componentId`, `gradeBandId`, `specialGradeId`, `creditApplications[].requirementId`.

**Pointed to by**

| Model | Field |
| --- | --- |
| [IssuedDocumentModel](../IssuedDocument/README.md) | `transcript.terms[].courses[].courseResultId` |
| [CourseResultModel](../CourseResult/README.md) | `previousResultId` |
| [GradeReportSubmissionModel](../GradeReportSubmission/README.md) | `entries[].courseResultId` |
| [GradeChangeRequestModel](../GradeChangeRequest/README.md) | `courseResultId` |
| [GradeChangeRequestModel](../GradeChangeRequest/README.md) | `application.resultingCourseResultId` |
| [AcademicCreditRecognitionModel](../AcademicCreditRecognition/README.md) | `lines[].sourceCourses[].courseResultId` |
| [StudentAcademicStandingModel](../StudentAcademicStanding/README.md) | `courseResultIds[]` |
| [ReadmissionRequestModel](../ReadmissionRequest/README.md) | `coursesToRepeat[].courseResultId` |
| [GraduationApplicationModel](../GraduationApplication/README.md) | `audit.requirements[].courseResultId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Use only assessment results that are `marked`, `final` and `counted: "yes"`.
- An `absent` assignment is not 0. Wait until staff excuse the student, give 0 or set a new date. Leave out an `excused` one.
- Set `gradeBandId` or `specialGradeId`, never both.
- For GPA and transcripts filter on `status: "approved"` **and** `current: "yes"`.
- `updateMany` skips the required checks. Before approving a whole grade sheet that way, check that every result has its outcome and rule versions.
- To make a new version, set the old one to `current: "no"` first, in the same transaction.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 08c attempts grading and results](../designs/BATCH_08C_ATTEMPTS_GRADING_AND_RESULTS.md)
- [Batch 09 grade submission and appeals](../designs/BATCH_09_GRADE_SUBMISSION_AND_APPEALS.md)
