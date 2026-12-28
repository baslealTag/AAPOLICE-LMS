# AssessmentModel

One quiz, test, exam, assignment or practice activity in a course section. This is its lasting identity; questions, times and rules are in AssessmentVersion.

## Who uses it and when

- **The instructor** creates it.
- **Students** see it in their course.
- **Course results** use it when it is `marked`.

## Example

```js
{ eLearningCourseId: math201AWeb, courseOfferingId: math201A, code: "quiz-1", title: { en: "Quiz 1", am: "ፈተና 1" },
  purpose: "quiz", contribution: "marked", assessmentSchemeVersionId: schemeV1, schemeComponentId: quizzesComponent,
  currentVersionId: quiz1v1, status: "active" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `eLearningCourseId` | id of [ELearningCourseModel](../ELearningCourse/README.md) |  |  | The workspace. |
| `courseOfferingId` | id of [CourseOfferingModel](../CourseOffering/README.md) |  |  | The section. |
| `code` | text (lowercased) |  |  | Short name inside the section. Stored in lowercase. |
| `title` | Amharic + English text | yes |  | Title shown to students. |
| `purpose` | `assignment` \| `test` \| `examination` \| `quiz` \| `practice` \| `other` |  |  | Kind of activity. |
| `contribution` | `marked` \| `non_marked` |  |  | `marked` counts for the grade, `non_marked` does not. |
| `assessmentSchemeVersionId` | id of [AssessmentSchemeVersionModel](../AssessmentSchemeVersion/README.md) |  |  | The grade breakdown it counts in. Needed when `marked`. |
| `schemeComponentId` | id (no `ref`) |  |  | Part of the grade it counts for, an item in that scheme's `components[]`. Needed when `marked`. |
| `courseTeachingPlanId` | id of [CourseTeachingPlanModel](../CourseTeachingPlan/README.md) |  |  | Teaching plan version its unit comes from. |
| `teachingPlanUnitId` | id (no `ref`) |  |  | Unit it belongs to, an item in that plan's `units[]`. |
| `currentVersionId` | id of [AssessmentVersionModel](../AssessmentVersion/README.md) |  |  | The version students take now. |
| `status` | `draft` \| `active` \| `archived` \| `cancelled` |  | `draft` | See Lifecycle. |
| `teachingAssignmentId` | id of [TeachingAssignmentModel](../TeachingAssignment/README.md) |  |  | The author's teaching assignment. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Lifecycle

`draft` → `active` → `archived` after the term, or `cancelled` if it is called off. When students can open it is decided by the version's `timing`, not by this status.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `courseOfferingId`, `code` | **Unique** | A code is used once per section. |
| `tenantId`, `courseOfferingId`, `status`, `purpose` | Lookup | Quizzes or exams of a section. |
| `tenantId`, `schemeComponentId` | Lookup | Everything counting for one part of the grade. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `eLearningCourseId` | [ELearningCourseModel](../ELearningCourse/README.md) |
| `courseOfferingId` | [CourseOfferingModel](../CourseOffering/README.md) |
| `assessmentSchemeVersionId` | [AssessmentSchemeVersionModel](../AssessmentSchemeVersion/README.md) |
| `courseTeachingPlanId` | [CourseTeachingPlanModel](../CourseTeachingPlan/README.md) |
| `currentVersionId` | [AssessmentVersionModel](../AssessmentVersion/README.md) |
| `teachingAssignmentId` | [TeachingAssignmentModel](../TeachingAssignment/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Ids without a `ref`** (`populate` does not work on these; the field tables say what each one identifies): `schemeComponentId`, `teachingPlanUnitId`.

**Pointed to by**

| Model | Field |
| --- | --- |
| [AssessmentVersionModel](../AssessmentVersion/README.md) | `assessmentId` |
| [StudentAssessmentAssignmentModel](../StudentAssessmentAssignment/README.md) | `assessmentId` |
| [AssessmentAttemptModel](../AssessmentAttempt/README.md) | `assessmentId` |
| [AssessmentResultModel](../AssessmentResult/README.md) | `assessmentId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- The author's assignment needs `manageAssessments: "yes"`.
- `currentVersionId` must be a version of this assessment.
- Refuse to publish while `contribution` is empty. Every AssessmentResult copies it and cannot be saved without it.
- Results of `non_marked` activities must never enter a CourseResult.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 08b question banks and assessments](../designs/BATCH_08B_QUESTION_BANKS_AND_ASSESSMENTS.md)
