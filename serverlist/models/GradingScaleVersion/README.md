# GradingScaleVersionModel

**Purpose:** One version of a grading scale: score bands (A, B, C...) with grade points, and special grades (I, W...).

## Example

Scale `aastu_ug` v1 has band A = 90–100 → 4.0. An AcademicPolicyVersion points to it, and a CourseResult records which version and band produced the grade.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `previousVersionId` | GradingScaleVersionModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `importBatchId` (The import that created the record (only for imported records).); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| GradingScaleVersionModel | `previousVersionId` |
| AcademicPolicyVersionModel | `gradingScaleVersionId` |
| AssessmentSchemeVersionModel | `gradingScaleVersionId` |
| CourseResultModel | `gradingScaleVersionId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
