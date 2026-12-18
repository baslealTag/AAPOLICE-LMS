# AssessmentSchemeVersionModel

**Purpose:** One version of an offering's grade breakdown: components (quizzes 20%, mid 30%, final 50%) and how they combine.

## Example

MATH201 A scheme v1: Quizzes 20%, Mid 30%, Final 50%. Each Assessment points to one component.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `courseOfferingId` | CourseOfferingModel |
| `previousVersionId` | AssessmentSchemeVersionModel |
| `gradingScaleVersionId` | GradingScaleVersionModel |
| `workflowDefinitionId` | WorkflowDefinitionModel |
| `workflowInstanceId` | WorkflowInstanceModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| AssessmentSchemeVersionModel | `previousVersionId` |
| AssessmentModel | `assessmentSchemeVersionId` |
| CourseResultModel | `assessmentSchemeVersionId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
