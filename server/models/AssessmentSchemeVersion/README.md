# AssessmentSchemeVersionModel

How the final mark of a course section is made up: quizzes 20%, mid exam 30%, final exam 50%, for example, and how several quizzes are combined.

## Who uses it and when

- **The instructor** proposes it at the start of the term; the **department** may approve it.
- **Assessments** say which component they count for.
- **CourseResult** is calculated with it.

## Example

```js
{ courseOfferingId: math201A, version: 1, status: "published",
  components: [ { code: "quizzes", category: "quiz", weightPercent: 20, aggregation: "best_n", bestN: 3 },
                { code: "mid", category: "midterm", weightPercent: 30, aggregation: "sum" },
                { code: "final", category: "final_exam", weightPercent: 50, minimumPercentRequired: 40 } ],
  rounding: { mode: "half_up", decimals: 2 } }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `courseOfferingId` | id of [CourseOfferingModel](../CourseOffering/README.md) |  |  | The section. |
| `version` | number |  | `1` | Version number, starting at 1. |
| `previousVersionId` | id of [AssessmentSchemeVersionModel](../AssessmentSchemeVersion/README.md) |  |  | The version it replaces. |
| `components[]` | list of objects, see below |  |  | Parts of the final mark. |
| `rounding` | object, see below |  |  | How the total is rounded. |
| `gradingScaleVersionId` | id of [GradingScaleVersionModel](../GradingScaleVersion/README.md) |  |  | Grading scale, copied from the academic policy. |
| `workflowDefinitionId` | id of [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |  |  | Approval route, if needed. |
| `workflowInstanceId` | id of [WorkflowInstanceModel](../WorkflowInstance/README.md) |  |  | The running approval. |
| `status` | `draft` \| `pending_approval` \| `published` \| `superseded` |  | `draft` | See Lifecycle. |
| `publishedAt` | date |  |  | When it was published. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `components[]`

Parts of the final mark. Each has an `_id` that assessments store.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `code` | text (lowercased) |  |  | Short name. |
| `name` | Amharic + English text | yes |  | Name shown to students. |
| `category` | `assignment` \| `quiz` \| `test` \| `midterm` \| `final_exam` \| `project` \| `lab` \| `participation` \| `other` |  |  | Kind of work. |
| `weightPercent` | number |  |  | Share of the final mark. All together must make 100. |
| `aggregation` | `sum` \| `average` \| `best_n` |  | `sum` | How several assessments are combined: `sum`, `average`, or `best_n`. |
| `bestN` | number |  |  | How many of the best to count, for `best_n`. |
| `dropLowest` | number |  | `0` | How many of the lowest to ignore. |
| `minimumPercentRequired` | number |  |  | Lowest percentage needed in this part to pass the course. |
| `required` | `yes` \| `no` |  | `yes` | Whether a student must have a mark for it. |

### `rounding`

How the total is rounded.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `mode` | `half_up` \| `down` \| `none` |  | `half_up` | `half_up` = ordinary, `down` = always down, `none` = not rounded. |
| `decimals` | number |  | `2` | Digits after the decimal point. |

## Lifecycle

`draft` → `pending_approval` → `published` → `superseded`. Once marks count under it, changes need a new version. Mark the old one `superseded` before publishing the new one.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `courseOfferingId`, `version` | **Unique** | A version number is used once per section. |
| `tenantId`, `courseOfferingId` | **Unique**, only when `status` is `published` | Only one published scheme per section. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `courseOfferingId` | [CourseOfferingModel](../CourseOffering/README.md) |
| `previousVersionId` | [AssessmentSchemeVersionModel](../AssessmentSchemeVersion/README.md) |
| `gradingScaleVersionId` | [GradingScaleVersionModel](../GradingScaleVersion/README.md) |
| `workflowDefinitionId` | [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |
| `workflowInstanceId` | [WorkflowInstanceModel](../WorkflowInstance/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [AssessmentSchemeVersionModel](../AssessmentSchemeVersion/README.md) | `previousVersionId` |
| [AssessmentModel](../Assessment/README.md) | `assessmentSchemeVersionId` |
| [CourseResultModel](../CourseResult/README.md) | `assessmentSchemeVersionId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Weights must add up to 100. The schema does not check.
- `bestN` is needed for `best_n`.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 08b question banks and assessments](../designs/BATCH_08B_QUESTION_BANKS_AND_ASSESSMENTS.md)
