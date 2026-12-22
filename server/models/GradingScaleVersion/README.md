# GradingScaleVersionModel

One version of the table that turns a score into a letter grade and grade points, plus special grades such as Incomplete.

## Who uses it and when

- **The academic office** defines and publishes it.
- **AcademicPolicyVersion** names the scale to use.
- **Result calculation** finds the band for a score. CourseResult keeps which version was used.

## Example

```js
{ code: "aastu_ug", version: 1, maximumScore: 100, maximumGradePoint: 4,
  scoreRounding: { mode: "half_up", decimalPlaces: 0 },
  bands: [ { label: "A", minimumScore: 85, maximumScore: 90, gradePoint: 4, isPassing: "yes", countsTowardGpa: "yes" },
           { label: "F", minimumScore: 0,  maximumScore: 40, gradePoint: 0, isPassing: "no",  countsTowardGpa: "yes" } ],
  specialGrades: [ { label: "I", description: { en: "Incomplete" }, isPassing: "no", countsTowardGpa: "no" } ] }
```
The numbers show the shape of the data; a real scale must cover every score from 0 to 100.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university. |
| `code` | text (lowercased) |  |  | Name of the scale family. |
| `version` | number |  | `1` | Version number, starting at 1. |
| `name` | Amharic + English text | yes |  | Title. |
| `description` | Amharic + English text |  |  | Optional notes. |
| `maximumScore` | number |  | `100` | Highest possible score. |
| `maximumGradePoint` | number |  | `4` | Highest possible grade point. |
| `scoreRounding` | object, see below |  |  | How to round a total score **once**, before choosing the band. |
| `bands[]` | list of objects, see below |  |  | Score ranges and their grades. |
| `specialGrades[]` | list of objects, see below |  |  | Grades given by decision, not by score, such as I (Incomplete) or W (Withdrawn). |
| `validFrom` | date |  |  | From when it may be used for new records. |
| `validUntil` | date |  |  | First moment it may no longer be used for new records. |
| `previousVersionId` | id of [GradingScaleVersionModel](../GradingScaleVersion/README.md) |  |  | The version it replaces. |
| `status` | `draft` \| `active` \| `retired` |  | `draft` | `draft`, `active` or `retired`. |
| `publishedAt` | date |  |  | When it became active. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `scoreRounding`

How to round a total score **once**, before choosing the band.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `mode` | `none` \| `half_up` \| `floor` \| `ceiling` |  | `none` | `none` = do not round, `half_up` = ordinary rounding, `floor` = always down, `ceiling` = always up. |
| `decimalPlaces` | number |  | `2` | Digits kept after the decimal point. |

### `bands[]`

Score ranges and their grades.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `label` | text |  |  | Letter grade, such as A+. |
| `description` | Amharic + English text |  |  | Meaning, such as Excellent. |
| `minimumScore` | number |  |  | Lowest score, included. |
| `maximumScore` | number |  |  | Upper limit, **not** included, except in the top band. |
| `gradePoint` | number |  |  | Points for the grade. |
| `isPassing` | `yes` \| `no` |  |  | Whether it passes the course. |
| `countsTowardGpa` | `yes` \| `no` |  |  | Whether it counts in the GPA. |

### `specialGrades[]`

Grades given by decision, not by score, such as I (Incomplete) or W (Withdrawn).

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `label` | text |  |  | The grade. |
| `description` | Amharic + English text |  |  | Meaning. |
| `gradePoint` | number |  |  | Points, if any. Often empty. |
| `isPassing` | `yes` \| `no` |  |  | Whether it passes the course. |
| `countsTowardGpa` | `yes` \| `no` |  |  | Whether it counts in the GPA. |

## Lifecycle

`draft` → `active` → `retired`. Never change an active scale. Old results keep the version they were graded with and are never regraded.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `code`, `version` | **Unique** | A version number is used once per scale. |
| `tenantId`, `code`, `status`, `validFrom` | Lookup | Newest active version of a scale. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `previousVersionId` | [GradingScaleVersionModel](../GradingScaleVersion/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [GradingScaleVersionModel](../GradingScaleVersion/README.md) | `previousVersionId` |
| [AcademicPolicyVersionModel](../AcademicPolicyVersion/README.md) | `gradingScaleVersionId` |
| [IssuedDocumentModel](../IssuedDocument/README.md) | `transcript.gradingScaleVersionIds[]` |
| [IssuedDocumentModel](../IssuedDocument/README.md) | `transcript.terms[].courses[].gradingScaleVersionId` |
| [AssessmentSchemeVersionModel](../AssessmentSchemeVersion/README.md) | `gradingScaleVersionId` |
| [CourseResultModel](../CourseResult/README.md) | `gradingScaleVersionId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Bands must cover every score from 0 to `maximumScore`, with no gaps or overlaps.
- Labels must not repeat across `bands` and `specialGrades`.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 02 academic policies](../designs/BATCH_02_ACADEMIC_POLICIES.md)
- [Batch 02 controller contracts](../designs/BATCH_02_CONTROLLER_CONTRACTS.md)
