# StudentAcademicStandingModel

A student's GPA, academic standing and yearly progress in one program at the end of one term. The system calculates and recommends; people decide.

## Who uses it and when

- **The standing service** calculates it after the term's grades are approved.
- **The academic commission** confirms the decision.
- **Registration, transcripts and graduation** read it.

## Example

```js
{ enrollmentId: abebeBsc, academicTermId: s2_2026,
  termTotals: { attemptedCredits: 18, earnedCredits: 15, gpaCredits: 18, gradePoints: 32.4, gpa: 1.8 },
  cumulativeTotals: { attemptedCredits: 36, earnedCredits: 33, gpaCredits: 36, gradePoints: 70.2, cgpa: 1.95 },
  recommendation: { outcome: "probation" }, decision: { outcome: "probation", decidedBy: commissionUser },
  version: 1, current: "yes", status: "confirmed" }
```
Check: 32.4 ÷ 18 = 1.80 and 70.2 ÷ 36 = 1.95.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `studentId` | id of [StudentModel](../Student/README.md) |  |  | The student. |
| `enrollmentId` | id of [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |  |  | The program enrollment evaluated. |
| `academicTermId` | id of [AcademicTermModel](../AcademicTerm/README.md) |  |  | The term that ended. |
| `termRegistrationId` | id of [StudentTermRegistrationModel](../StudentTermRegistration/README.md) |  |  | Registration in that term. |
| `placementId` | id of [StudentProgramPlacementModel](../StudentProgramPlacement/README.md) |  |  | Program and year the student was in. |
| `academicPolicyVersionId` | id of [AcademicPolicyVersionModel](../AcademicPolicyVersion/README.md) |  |  | Rules used. |
| `curriculumVersionId` | id of [CurriculumVersionModel](../CurriculumVersion/README.md) |  |  | Curriculum used. |
| `termTotals` | object, see below |  |  | Totals of **this term only**. |
| `cumulativeTotals` | object, see below |  |  | Totals from admission until this term, included. |
| `courseResultIds[]` | list of: id of [CourseResultModel](../CourseResult/README.md) |  |  | Exact grade versions behind the cumulative totals. |
| `creditRecognitionIds[]` | list of: id of [AcademicCreditRecognitionModel](../AcademicCreditRecognition/README.md) |  |  | Recognized credits that were counted. |
| `completedTerms` | number |  |  | Terms completed, this one included. |
| `priorConsecutiveProbationTerms` | number |  | `0` | Probation terms in a row just **before** this one. |
| `recommendation` | object, see below |  |  | What the policy rules suggest. |
| `decision` | object, see below |  |  | The official standing. |
| `progression` | object, see below |  |  | Whether the student may move to the next year. |
| `workflowDefinitionId` | id of [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |  |  | Approval route used. |
| `workflowInstanceId` | id of [WorkflowInstanceModel](../WorkflowInstance/README.md) |  |  | The running approval. |
| `version` | number |  | `1` | Version number, starting at 1. |
| `previousStandingId` | id of [StudentAcademicStandingModel](../StudentAcademicStanding/README.md) |  |  | The version it replaces. |
| `current` | `yes` \| `no` |  | `yes` | `yes` for the newest version. |
| `calculatedAt` | date |  |  | When it was calculated. |
| `status` | `calculated` \| `under_review` \| `confirmed` \| `superseded` |  | `calculated` | See Lifecycle. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `termTotals`

Totals of **this term only**.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `attemptedCredits` | number |  |  | Credits taken. |
| `earnedCredits` | number |  |  | Credits passed. |
| `gpaCredits` | number |  |  | Credits that count toward GPA. |
| `gradePoints` | number |  |  | Sum of grade point × credits. |
| `gpa` | number |  |  | `gradePoints` ÷ `gpaCredits`. Empty when there were no GPA credits. |

### `cumulativeTotals`

Totals from admission until this term, included.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `attemptedCredits` | number |  |  | Credits taken. |
| `earnedCredits` | number |  |  | Credits passed or recognized. |
| `recognizedCredits` | number |  |  | Credits from earlier study, already inside `earnedCredits`. |
| `gpaCredits` | number |  |  | Credits that count toward GPA. |
| `gradePoints` | number |  |  | Sum of grade point × credits. |
| `cgpa` | number |  |  | Cumulative GPA. |
| `majorCgpa` | number |  |  | Cumulative GPA of `major_compulsory` courses only. |

### `recommendation`

What the policy rules suggest.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `standingRuleId` | id (no `ref`) |  |  | Rule that matched, an item in the policy's `standingRules[]`. |
| `outcome` | `good_standing` \| `warning` \| `probation` \| `dismissal_review` \| `undetermined` |  | `undetermined` | Suggested standing. |

### `decision`

The official standing. Empty until confirmed.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `outcome` | `good_standing` \| `warning` \| `probation` \| `suspended` \| `dismissed` |  |  | Standing decided. |
| `minimumTermsOut` | number, 1 or more | for `suspended` |  | Regular terms the student must stay out. Copied from the policy's `readmissionRules`. The term of return is chosen later, in a [ReadmissionRequest](../ReadmissionRequest/README.md). |
| `decidedAt` | date |  |  | When. |
| `decidedBy` | id of [UserModel](../User/README.md) |  |  | Who. |
| `note` | Amharic + English text |  |  | Explanation. |

### `progression`

Whether the student may move to the next year. Filled only when a study year ends.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `progressionRuleId` | id (no `ref`) |  |  | Rule used, an item in the policy's `progressionRules[]`. |
| `targetStudyYear` | number |  |  | The year the student would enter. |
| `outcome` | `not_evaluated` \| `eligible` \| `not_eligible` |  | `not_evaluated` | Result of the check. |

## Lifecycle

`calculated` → `under_review` → `confirmed` → `superseded` when a newer version replaces it. A confirmed standing is not edited; a grade change makes a new version.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `enrollmentId`, `academicTermId` | **Unique**, only when `current` is `yes` | Only one current standing per enrollment and term. |
| `tenantId`, `enrollmentId`, `academicTermId`, `version` | **Unique** | A version number is used once. |
| `tenantId`, `academicTermId`, `current`, `status` | Lookup | Standings of a term still to confirm. |
| `tenantId`, `academicTermId`, `decision.outcome` | Lookup | Everyone on probation in a term, for example. |
| `tenantId`, `studentId`, `current` | Lookup | A student's history. |
| `tenantId`, `courseResultIds` | Lookup | Standings that become out of date when a grade changes. |
| `tenantId`, `workflowInstanceId` | **Unique**, only when `workflowInstanceId` is set | One approval belongs to one standing. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `studentId` | [StudentModel](../Student/README.md) |
| `enrollmentId` | [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |
| `academicTermId` | [AcademicTermModel](../AcademicTerm/README.md) |
| `termRegistrationId` | [StudentTermRegistrationModel](../StudentTermRegistration/README.md) |
| `placementId` | [StudentProgramPlacementModel](../StudentProgramPlacement/README.md) |
| `academicPolicyVersionId` | [AcademicPolicyVersionModel](../AcademicPolicyVersion/README.md) |
| `curriculumVersionId` | [CurriculumVersionModel](../CurriculumVersion/README.md) |
| `courseResultIds[]` | [CourseResultModel](../CourseResult/README.md) |
| `creditRecognitionIds[]` | [AcademicCreditRecognitionModel](../AcademicCreditRecognition/README.md) |
| `decision.decidedBy` | [UserModel](../User/README.md) |
| `workflowDefinitionId` | [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |
| `workflowInstanceId` | [WorkflowInstanceModel](../WorkflowInstance/README.md) |
| `previousStandingId` | [StudentAcademicStandingModel](../StudentAcademicStanding/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Ids without a `ref`** (`populate` does not work on these; the field tables say what each one identifies): `recommendation.standingRuleId`, `progression.progressionRuleId`.

**Pointed to by**

| Model | Field |
| --- | --- |
| [IssuedDocumentModel](../IssuedDocument/README.md) | `transcript.terms[].academicStandingId` |
| [StudentAcademicStandingModel](../StudentAcademicStanding/README.md) | `previousStandingId` |
| [ReadmissionRequestModel](../ReadmissionRequest/README.md) | `standingId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Use only approved, current CourseResults.
- Check the policy's `standingRules` by priority. If none matches, save `undetermined`.
- Repeated courses follow the policy's `gpaRules.repeatHandling`.
- Confirming `suspended` or `dismissed` must also change the status of StudentProgramEnrollment and place an `academic` [StudentHold](../StudentHold/README.md) without an end date.
- A suspended student registers again only after an approved ReadmissionRequest.
- When a corrected grade leads to a new version that no longer says `suspended` or `dismissed`, set the enrollment back, release the hold and cancel an open ReadmissionRequest. No readmission is needed.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 10 standing credits and graduation](../designs/BATCH_10_STANDING_CREDITS_AND_GRADUATION.md)
