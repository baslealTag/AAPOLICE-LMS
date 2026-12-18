# AssessmentVersionModel

**Purpose:** The published setup of an assessment: items, timing, attempts and visibility.

## Example

Quiz 1 v1: 10 questions, 20 minutes, open Sep 20 08:00–18:00. Student assignments and attempts point to v1.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `assessmentId` | AssessmentModel |
| `previousVersionId` | AssessmentVersionModel |
| `items[].questionId` | QuestionModel |
| `items[].pool.bankId` | QuestionBankModel |
| `audience.classGroupIds[]` | StudentClassGroupModel |
| `workflowDefinitionId` | WorkflowDefinitionModel |
| `workflowInstanceId` | WorkflowInstanceModel |
| `publishedBy` | UserModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Pointed to by

| Model | Field |
| --- | --- |
| AssessmentModel | `currentVersionId` |
| AssessmentVersionModel | `previousVersionId` |
| StudentAssessmentAssignmentModel | `assessmentVersionId` |
| AssessmentAttemptModel | `assessmentVersionId` |
| AssessmentResultModel | `assessmentVersionId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
