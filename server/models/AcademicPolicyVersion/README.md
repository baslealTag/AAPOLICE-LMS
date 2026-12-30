# AcademicPolicyVersionModel

One version of the university's academic rules: credit limits, when an advisor must agree, how GPA is worked out, when a student is on probation, and what is needed to graduate. It also names the grading scale.

## Who uses it and when

- **The academic office** writes and publishes it.
- **Enrollment, placement and term registration** store the exact version that applies to the student.
- **Registration, GPA, standing, appeal and graduation services** read their limits from it.

## Example

```js
{ code: "ug_regular", version: 3, academicLevelIds: [undergraduate], studyModeIds: [regular], gradingScaleVersionId: aastuUgV1,
  creditLoadRules: { minimumCredits: 12, maximumCredits: 21, maximumCreditsWithApproval: 24, overloadWorkflowDefinitionId: overloadV1 },
  gpaRules: { repeatHandling: "latest", decimalPlaces: 2, roundingMode: "half_up" },
  standingRules: [ { priority: 1, outcome: "probation", maximumCgpa: 2.0 },
                   { priority: 2, outcome: "good_standing", minimumCgpa: 2.0 } ],
  graduationRules: { minimumCgpa: 2.0, distinctions: [ { title: { en: "Distinction" }, minimumCgpa: 3.25 },
                                                      { title: { en: "Great Distinction" }, minimumCgpa: 3.75 } ] } }
```
The numbers are illustrations, not official AASTU rules.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `code` | text (lowercased) |  |  | Name of the policy family. |
| `version` | number |  | `1` | Version number, starting at 1. |
| `name` | Amharic + English text | yes |  | Title. |
| `description` | Amharic + English text |  |  | Optional notes. |
| `organizationUnitId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Unit responsible for the policy. It does **not** decide whom the policy applies to. |
| `programIds[]` | list of: id of [ProgramModel](../Program/README.md) |  |  | Programs it applies to. Empty means all. |
| `academicLevelIds[]` | list of: id of [AcademicLevelModel](../AcademicLevel/README.md) |  |  | Levels it applies to. Empty means all. |
| `studyModeIds[]` | list of: id of [StudyModeModel](../StudyMode/README.md) |  |  | Study modes it applies to. Empty means all. |
| `campusIds[]` | list of: id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Campuses it applies to. Empty means all. |
| `gradingScaleVersionId` | id of [GradingScaleVersionModel](../GradingScaleVersion/README.md) |  |  | Exact grading scale used with this policy. |
| `creditLoadRules` | object, see below |  |  | Credits a student may take in one term. |
| `registrationRules` | object, see below |  |  | When an advisor must agree, and one corequisite rule. |
| `gpaRules` | object, see below |  |  | How GPA is calculated. |
| `standingRules[]` | list of objects, see below |  |  | Rules for a student's academic standing. |
| `progressionRules[]` | list of objects, see below |  |  | What is needed to move to a given year of study. |
| `readmissionRules` | object, see below |  |  | How long a suspended student stays out, and who may come back. |
| `gradeChangeRules` | object, see below |  |  | Time limits for appeals and Incompletes. |
| `graduationRules` | object, see below |  |  | Grades needed to graduate. |
| `validFrom` | date |  |  | From when it is given to new records. |
| `validUntil` | date |  |  | First moment it is no longer given to new records. |
| `previousVersionId` | id of [AcademicPolicyVersionModel](../AcademicPolicyVersion/README.md) |  |  | The version it replaces. |
| `status` | `draft` \| `active` \| `retired` |  | `draft` | `draft`, `active` or `retired`. |
| `publishedAt` | date |  |  | When it became active. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `creditLoadRules`

Credits a student may take in one term.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `minimumCredits` | number |  |  | Fewer than this is an underload. |
| `maximumCredits` | number |  |  | Most a student may take without special approval. |
| `maximumCreditsWithApproval` | number |  |  | Most even with approval. |
| `underloadWorkflowDefinitionId` | id of [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |  |  | Approval route for taking fewer. |
| `overloadWorkflowDefinitionId` | id of [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |  |  | Approval route for taking more. |

### `registrationRules`

When an advisor must agree, and one corequisite rule.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `advisorReviewForCustomSelection` | `yes` \| `no` |  |  | Whether the advisor reviews a student's own course choice. |
| `advisorReviewForAddDrop` | `yes` \| `no` |  |  | Whether the advisor reviews add/drop requests. |
| `allowPriorPassForCorequisites` | `yes` \| `no` |  |  | Whether having already passed a corequisite is enough. |

### `gpaRules`

How GPA is calculated.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `repeatHandling` | `latest` \| `highest` \| `all` |  | `latest` | Which attempt counts when a course is repeated. |
| `decimalPlaces` | number |  | `2` | Digits kept in the final GPA. |
| `roundingMode` | `none` \| `half_up` \| `floor` \| `ceiling` |  | `half_up` | How the final GPA is rounded. |

### `standingRules[]`

Rules for a student's academic standing. Read in `priority` order; the first match wins.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `priority` | number |  |  | Order of checking, lowest first. |
| `outcome` | `good_standing` \| `warning` \| `probation` \| `dismissal_review` |  |  | Result when the rule matches. |
| `description` | Amharic + English text |  |  | Explanation for people. |
| `minimumCgpa` | number |  |  | CGPA must be at least this. |
| `maximumCgpa` | number |  |  | CGPA must be **below** this. |
| `minimumCompletedTerms` | number |  |  | Only applies after this many terms. |
| `minimumConsecutiveProbationTerms` | number |  |  | Only applies after this many probation terms in a row. |

### `progressionRules[]`

What is needed to move to a given year of study.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `targetStudyYear` | number |  |  | The year being entered. |
| `minimumEarnedCredits` | number |  |  | Credits that must be earned. |
| `minimumCgpa` | number |  |  | CGPA needed. |
| `description` | Amharic + English text |  |  | Explanation for people. |

### `readmissionRules`

How long a student suspended for **grades** stays out, and who may come back. Each request is a [ReadmissionRequest](../ReadmissionRequest/README.md). For misconduct the committee decides the length, in a [DisciplinaryCase](../DisciplinaryCase/README.md).

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `minimumTermsOut` | number, 1 or more |  |  | Regular terms a suspended student must stay out. Copied to the standing decision. |
| `cgpaRules[]` | list of objects, see below |  |  | CGPA needed to come back. Empty = no CGPA limit. |
| `maximumReadmissions` | number |  |  | How often one enrollment may be readmitted after a suspension for grades. Empty = no limit. |
| `exceptionAllowed` | `yes` \| `no` |  | `no` | May the approver accept a student outside these rules? |
| `workflowDefinitionId` | id of [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |  |  | Approval route. Empty = the registrar decides directly. |

### `readmissionRules.cgpaRules[]`

CGPA needed to come back. The rule with the highest `minimumCompletedTerms` reached applies.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `minimumCompletedTerms` | number | yes |  | Applies from this many completed terms on. |
| `minimumCgpa` | number | yes |  | CGPA must be at least this. |

### `gradeChangeRules`

Time limits for appeals and Incompletes. Empty means no limit was set.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `appealWindowDays` | number |  |  | Days to appeal, counted from publication of the grades. |
| `incompleteCompletionDays` | number |  |  | Days to finish an Incomplete. |

### `graduationRules`

Grades needed to graduate.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `minimumCgpa` | number |  |  | Overall CGPA needed. |
| `minimumMajorCgpa` | number |  |  | CGPA needed in major courses. |
| `distinctions[]` | list of objects, see below |  |  | Honours. |

### `graduationRules.distinctions[]`

Honours. The highest one reached is given.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `title` | Amharic + English text |  |  | Name of the honour. |
| `minimumCgpa` | number |  |  | CGPA needed for it. |

## Lifecycle

`draft` → `active` → `retired`. Do not change an active policy. Publishing version 4 does not move students from version 3; that needs its own decision.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `code`, `version` | **Unique** | A version number is used once per policy. |
| `tenantId`, `code`, `status`, `validFrom` | Lookup | Makes it fast to find records by `code`, `status`, newest or highest `validFrom` first. |
| `tenantId`, `gradingScaleVersionId`, `status` | Lookup | Policies using a grading scale. |
| `tenantId`, `organizationUnitId`, `status` | Lookup | Makes it fast to find records by `organizationUnitId`, `status`. |
| `tenantId`, `programIds`, `status`, `validFrom` | Lookup | Makes it fast to find records by `programIds`, `status`, newest or highest `validFrom` first. |
| `tenantId`, `academicLevelIds`, `status` | Lookup | Makes it fast to find records by `academicLevelIds`, `status`. |
| `tenantId`, `studyModeIds`, `status` | Lookup | Makes it fast to find records by `studyModeIds`, `status`. |
| `tenantId`, `campusIds`, `status` | Lookup | Makes it fast to find records by `campusIds`, `status`. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `organizationUnitId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `programIds[]` | [ProgramModel](../Program/README.md) |
| `academicLevelIds[]` | [AcademicLevelModel](../AcademicLevel/README.md) |
| `studyModeIds[]` | [StudyModeModel](../StudyMode/README.md) |
| `campusIds[]` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `gradingScaleVersionId` | [GradingScaleVersionModel](../GradingScaleVersion/README.md) |
| `creditLoadRules.underloadWorkflowDefinitionId` | [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |
| `creditLoadRules.overloadWorkflowDefinitionId` | [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |
| `readmissionRules.workflowDefinitionId` | [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |
| `previousVersionId` | [AcademicPolicyVersionModel](../AcademicPolicyVersion/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [AcademicPolicyVersionModel](../AcademicPolicyVersion/README.md) | `previousVersionId` |
| [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) | `academicPolicyVersionId` |
| [StudentProgramPlacementModel](../StudentProgramPlacement/README.md) | `academicPolicyVersionId` |
| [IssuedDocumentModel](../IssuedDocument/README.md) | `transcript.academicPolicyVersionId` |
| [InitialStudentRegistrationModel](../InitialStudentRegistration/README.md) | `placement.academicPolicyVersionId` |
| [StudentTermRegistrationModel](../StudentTermRegistration/README.md) | `academicPolicyVersionId` |
| [CourseResultModel](../CourseResult/README.md) | `academicPolicyVersionId` |
| [StudentAcademicStandingModel](../StudentAcademicStanding/README.md) | `academicPolicyVersionId` |
| [GraduationApplicationModel](../GraduationApplication/README.md) | `academicPolicyVersionId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- If two active policies match the same student equally, someone must choose. Do not pick one silently.
- `minimumCredits` ≤ `maximumCredits` ≤ `maximumCreditsWithApproval`.
- If no standing rule matches, send the case for review.
- `dismissal_review` never withdraws a student by itself.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 02 academic policies](../designs/BATCH_02_ACADEMIC_POLICIES.md)
- [Batch 02 controller contracts](../designs/BATCH_02_CONTROLLER_CONTRACTS.md)
