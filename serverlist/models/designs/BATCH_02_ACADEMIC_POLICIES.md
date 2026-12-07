# Batch 2: academic policies and grading scales

Implemented at schema level: 2026-10-05. Two new models are registered, and
StudentProgramEnrollmentModel / StudentProgramPlacementModel each gain one
academicPolicyVersionId reference and a lookup index. No controllers, routes,
calculation engine, import handlers, seed configuration, or live migration are
implemented in this batch.

Future runtime work is recorded in
[controller contracts](BATCH_02_CONTROLLER_CONTRACTS.md). Implementation order
remains in the [roadmap](../IMPLEMENTATION_PLAN.md).

## Relationship and versioning

An enrollment pins its admission-time AcademicPolicyVersion. Each placement
pins its resolved stage-specific AcademicPolicyVersion, including when it is
the same as the admission policy. Each policy pins a GradingScaleVersion.
The curriculum determines required courses and local credit hours; the policy
determines credit limits, GPA/standing/progression rules, and grading scale.

Both new models store an entire version in one document. There is no separate
stable parent model. `code` identifies the family; `version` identifies its
revision, and `_id` is the exact foreign-key target. `previousVersionId` links
the prior revision in the same tenant/family. New published revisions have new
IDs. They do not redirect existing enrollment, placement, or result references.

`draft` means editable preparation; `active` means published configuration
eligible for new assignments within its validity/scope; `retired` stops new
assignments, not historical reading or authorized teach-out. Controllers must
keep published academic content immutable. Mongoose does not enforce that
immutability, publication readiness, or reference ownership.

## Shared fields on both new models

| Field                     | Type / purpose                                                                       |
| ------------------------- | ------------------------------------------------------------------------------------ |
| tenantId                  | ObjectId -> OrganizationModel; trusted owning tenant                                 |
| code                      | Trimmed, lowercase String; stable family code, e.g. ug_regular                       |
| version                   | Number, default 1; controller-enforced positive integer                              |
| name                      | multilingualRequired; English and Amharic names                                      |
| description               | multilingualOptional                                                                 |
| validFrom                 | Date; inclusive start for new assignments                                            |
| validUntil                | Optional Date; exclusive end for new assignments; absent/null is open-ended          |
| previousVersionId         | ObjectId -> same model; predecessor, not a live fallback                             |
| status                    | draft / active / retired, default draft                                              |
| publishedAt               | Date of validated publication; set by service                                        |
| sourceSystem / externalId | Optional trimmed Strings; source identity of this particular revision                |
| importBatchId             | Optional ObjectId -> ImportBatchModel; provenance, not an implemented import handler |
| createdBy                 | ObjectId -> UserModel; trusted actor                                                 |
| createdAt / updatedAt     | Automatic timestamps                                                                 |
| \_\_v                     | Mongoose revision for optimistic concurrency; not the academic version number        |

Both schemas set timestamps and optimisticConcurrency. There is no updatedBy
or custom business validator. Names retain the existing multilingualRequired
language requirements. Structural casting and enum checks remain in Mongoose;
business validation belongs to future controllers/services.

## GradingScaleVersionModel

| Field                                     | Type / meaning                                                       |
| ----------------------------------------- | -------------------------------------------------------------------- |
| maximumScore                              | Number, default 100; maximum of the normalized course score          |
| maximumGradePoint                         | Number, default 4; upper limit for points in this scale              |
| scoreRounding.mode                        | none / half_up / floor / ceiling, default none                       |
| scoreRounding.decimalPlaces               | Number, default 2; precision when rounding is enabled                |
| bands                                     | Array of numeric-score grade bands, default []                       |
| bands.\_id                                | Automatic Mongo subdocument ID                                       |
| bands.label                               | Trimmed String, not an enum; configurable A+, A, B, etc.             |
| bands.description                         | multilingualOptional                                                 |
| bands.minimumScore                        | Inclusive lower bound                                                |
| bands.maximumScore                        | Exclusive upper bound, except the final maximumScore is included     |
| bands.gradePoint                          | Numeric points for the grade                                         |
| bands.isPassing                           | yes / no; explicit, no default                                       |
| bands.countsTowardGpa                     | yes / no; explicit, no default                                       |
| specialGrades                             | Array of non-score outcomes, default []                              |
| specialGrades.\_id / label / description  | Same identity/label/description conventions as bands                 |
| specialGrades.gradePoint                  | Optional Number or null; required by service if it counts toward GPA |
| specialGrades.isPassing / countsTowardGpa | yes / no; explicit, no default                                       |

Singleton scoreRounding has no \_id. Arrays have automatic \_ids for reliable
draft updates and historical grade references. No custom keys are introduced.

Example: B has minimumScore 70 and maximumScore 80. Exactly 70 is B; exactly
80 belongs to A. Exactly 100 belongs to the final A+ band. With half_up at two
decimal places, 84.999 becomes 85.00 **before** band lookup; with none, it stays
in the 80-85 band. Do not round twice. The normalized score conversion from
assessment marks/weights belongs to later result processing.

F can be `isPassing: "no"`, `countsTowardGpa: "yes"`, gradePoint 0: it lowers
GPA but earns no passed credits. Incomplete I or withdrawal W can be non-passing,
non-GPA outcomes with gradePoint null. They have no numeric score boundaries
and require an authorized academic outcome, not automatic band matching.

## AcademicPolicyVersionModel

| Field                                             | Type / meaning                                                             |
| ------------------------------------------------- | -------------------------------------------------------------------------- |
| organizationUnitId                                | Optional ObjectId -> OrganizationUnitModel; responsible unit               |
| programIds                                        | ObjectId[] -> ProgramModel, default []; applicable programs                |
| academicLevelIds                                  | ObjectId[] -> shared AcademicLevelModel, default []                        |
| studyModeIds                                      | ObjectId[] -> StudyModeModel, default []                                   |
| campusIds                                         | ObjectId[] -> OrganizationUnitModel, default []; eligible campuses         |
| gradingScaleVersionId                             | Exact ObjectId -> GradingScaleVersionModel                                 |
| creditLoadRules.minimumCredits                    | Minimum normal local credit hours per enrollment/term                      |
| creditLoadRules.maximumCredits                    | Maximum normal local credit hours per enrollment/term                      |
| creditLoadRules.maximumCreditsWithApproval        | Optional approved overload ceiling, not automatic permission               |
| creditLoadRules.underloadWorkflowDefinitionId     | Optional ObjectId -> WorkflowDefinitionModel                               |
| creditLoadRules.overloadWorkflowDefinitionId      | Optional ObjectId -> WorkflowDefinitionModel                               |
| registrationRules.advisorReviewForCustomSelection | Explicit yes / no; advisor review for customized selection                 |
| registrationRules.advisorReviewForAddDrop         | Explicit yes / no; advisor review for add/drop                             |
| registrationRules.allowPriorPassForCorequisites   | Explicit yes / no; whether an approved prior pass satisfies a co-requisite |
| gpaRules.repeatHandling                           | latest / highest / all, default latest                                     |
| gpaRules.decimalPlaces                            | Number, default 2; final GPA precision when rounding is enabled            |
| gpaRules.roundingMode                             | none / half_up / floor / ceiling, default half_up                          |
| standingRules                                     | Array, default []; ordered conditional recommendations                     |
| standingRules.\_id                                | Automatic subdocument ID                                                   |
| standingRules.priority                            | Positive integer, lower value evaluated first                              |
| standingRules.outcome                             | good_standing / warning / probation / dismissal_review                     |
| standingRules.description                         | multilingualOptional                                                       |
| standingRules.minimumCgpa                         | Optional inclusive lower bound                                             |
| standingRules.maximumCgpa                         | Optional exclusive upper bound                                             |
| standingRules.minimumCompletedTerms               | Optional minimum eligible completed terms                                  |
| standingRules.minimumConsecutiveProbationTerms    | Optional minimum consecutive prior probation terms                         |
| progressionRules                                  | Array, default []; eligibility thresholds for a study year                 |
| progressionRules.\_id                             | Automatic subdocument ID                                                   |
| progressionRules.targetStudyYear                  | Positive integer; target relative study year                               |
| progressionRules.minimumEarnedCredits             | Passed/recognized local credits, not attempted credits                     |
| progressionRules.minimumCgpa                      | Minimum cumulative GPA                                                     |
| progressionRules.description                      | multilingualOptional                                                       |
| graduationRules.minimumCgpa                       | Overall minimum cumulative GPA                                             |
| graduationRules.minimumMajorCgpa                  | Optional minimum GPA of major_compulsory courses                           |

creditLoadRules, registrationRules, gpaRules, and graduationRules are singleton
subdocuments with no \_id, initialized to empty objects with any declared child
defaults. Registration flags, credit bounds, and graduation bounds have no
implicit policy values. Empty draft rule blocks are not evidence of readiness
for publication. Defaults are configuration conveniences, not declarations of
the country's academic policy.

Scope arrays are intersected: every nonempty dimension must match the student
context. Empty means unrestricted **inside this tenant**, not public access.
organizationUnitId alone does not cover every descendant program. Resolve the
actual program, applicable level, mode and campus explicitly. For integrated
multi-level curricula, resolve the level of the current registration/result;
do not infer it from the first program level. Multiple matching policies need
explicit authorized selection; no first-match/latest-document shortcut.

Standing conditions within one rule are AND conditions. Evaluate priorities
ascending; use the first matching rule. Missing/null bounds are unrestricted.
If no rule matches, return no determination/review-needed, not good standing.
Missing GPA is not zero. dismissal_review is a recommendation for approved
review, not permission to withdraw an enrollment automatically. Actual academic
standing history is planned in batch 10.

Progression thresholds do not automatically choose Electrical Engineering or
a specialization; existing choice/placement workflows still govern those moves.
Curriculum mandatory courses/prerequisites cannot be disabled by these policy
flags. Graduation also requires all curriculum courses and minimum credits,
approved equivalencies where applicable, and an award-destination Program.
Common Engineering entry stages may not grant a degree.

### Repeat handling and GPA

Within one enrollment, group attempts by stable CourseModel ID, not the course
title or a single CourseVersion ID. Preserve every finalized result.

- latest: the most recent eligible finalized attempt counts, even if worse.
- highest: the eligible attempt with highest grade points counts; latest wins
  ties under the planned deterministic service rule.
- all: all eligible attempts count in GPA. This does not award repeated earned
  credits multiple times toward the same curriculum requirement.

Special non-GPA outcomes are not eligible replacements. A repeated F after a
passing grade can affect GPA under latest while prior completion evidence must
still be assessed under the separately approved completion policy; repeatHandling
alone must not erase a historical pass or decide earned-credit revocation.

GPA = sum(selected eligible credits \* grade points) / sum(selected eligible
credits). With no eligible credits, GPA is unavailable, not zero. Use each
result's original grading-scale/credit application. Do not average term GPAs or
round intermediate quality-point totals. Rounding occurs once on the final
quotient; none disables arithmetic rounding regardless of decimalPlaces.
Mixed 4-point/5-point scales require an approved conversion or separate totals,
not silently combining incomparable grade points.

## Enrollment and placement enhancements

Both existing models add academicPolicyVersionId -> AcademicPolicyVersionModel.
No existing field is removed and no gradingScaleVersionId is duplicated there.
Enrollment retains the admission baseline; placement stores its actual resolved
stage policy even if inherited. Do not dynamically fall back to a current tenant
policy when the placement pin is missing. Legacy records need reviewed backfill.
Term-specific exceptions and effective credit limits belong to the future
StudentTermRegistrationModel, not these admission/stage records.

## Indexes

GradingScaleVersionModel:

- Unique tenantId + code + version.
- tenantId + code + status + validFrom descending.
- Partial unique tenantId + sourceSystem + externalId when both source fields
  are strings. Source IDs identify individual versions, not the family.

AcademicPolicyVersionModel:

- The same family, validity, and source indexes above.
- tenantId + gradingScaleVersionId + status (scale impact/history lookup).
- tenantId + organizationUnitId + status.
- tenantId + programIds + status + validFrom descending.
- Separate tenantId + academicLevelIds/studyModeIds/campusIds + status indexes,
  one array path per index; no illegal compound parallel-array index.

Enrollment and placement each add nonunique tenantId + academicPolicyVersionId

- status. All old indexes remain, including one active placement per enrollment.
  No existing index is removed or live database index synchronized here.

## Connected example: Hana

IDs below are symbolic placeholders for real ObjectIds. The bounds/grades are
illustrative, not an assertion of national or institutional regulations.

```js
// GradingScaleVersionModel
{
  _id: scaleV1Id, tenantId: universityId, code: "ug_regular", version: 1,
  name: { en: "UG regular grading scale", am: "የመደበኛ ቅድመ ምረቃ ውጤት መለኪያ" },
  description: { en: "Approved illustrative scale", am: "የጸደቀ ምሳሌ መለኪያ" },
  maximumScore: 100, maximumGradePoint: 4,
  scoreRounding: { mode: "half_up", decimalPlaces: 2 },
  bands: [
    { label: "F", minimumScore: 0, maximumScore: 50, gradePoint: 0, isPassing: "no", countsTowardGpa: "yes" },
    { label: "D", minimumScore: 50, maximumScore: 60, gradePoint: 1, isPassing: "yes", countsTowardGpa: "yes" },
    { label: "C", minimumScore: 60, maximumScore: 70, gradePoint: 2, isPassing: "yes", countsTowardGpa: "yes" },
    { label: "B", minimumScore: 70, maximumScore: 80, gradePoint: 3, isPassing: "yes", countsTowardGpa: "yes" },
    { label: "A", minimumScore: 80, maximumScore: 85, gradePoint: 4, isPassing: "yes", countsTowardGpa: "yes" },
    { label: "A+", minimumScore: 85, maximumScore: 100, gradePoint: 4, isPassing: "yes", countsTowardGpa: "yes" }
  ],
  specialGrades: [
    { label: "I", gradePoint: null, isPassing: "no", countsTowardGpa: "no" },
    { label: "W", gradePoint: null, isPassing: "no", countsTowardGpa: "no" }
  ],
  validFrom: "2026-09-01", validUntil: null, previousVersionId: null,
  status: "active", publishedAt: "2026-08-20", createdBy: academicAdminId,
  sourceSystem: "legacy_academic_catalog", externalId: "UG-SCALE-V1",
  importBatchId: configurationImportId
}

// AcademicPolicyVersionModel
{
  _id: policyV1Id, tenantId: universityId, code: "ug_engineering_regular", version: 1,
  name: { en: "Engineering academic policy", am: "የኢንጂነሪንግ የትምህርት ፖሊሲ" },
  organizationUnitId: engineeringCollegeId,
  programIds: [engineeringId, electricalId], academicLevelIds: [undergraduateId],
  studyModeIds: [regularId], campusIds: [mainCampusId],
  gradingScaleVersionId: scaleV1Id,
  creditLoadRules: {
    minimumCredits: 12, maximumCredits: 21, maximumCreditsWithApproval: 24,
    underloadWorkflowDefinitionId: underloadApprovalId,
    overloadWorkflowDefinitionId: overloadApprovalId
  },
  registrationRules: {
    advisorReviewForCustomSelection: "yes", advisorReviewForAddDrop: "yes",
    allowPriorPassForCorequisites: "yes"
  },
  gpaRules: { repeatHandling: "latest", decimalPlaces: 2, roundingMode: "half_up" },
  standingRules: [
    { priority: 1, outcome: "dismissal_review", minimumCgpa: 0, maximumCgpa: 1.5, minimumCompletedTerms: 2, minimumConsecutiveProbationTerms: 2 },
    { priority: 2, outcome: "probation", minimumCgpa: 0, maximumCgpa: 2, minimumCompletedTerms: 1 },
    { priority: 3, outcome: "good_standing", minimumCgpa: 2, minimumCompletedTerms: 1 }
  ],
  progressionRules: [
    { targetStudyYear: 2, minimumEarnedCredits: 30, minimumCgpa: 2 },
    { targetStudyYear: 3, minimumEarnedCredits: 60, minimumCgpa: 2 }
  ],
  graduationRules: { minimumCgpa: 2, minimumMajorCgpa: 2 },
  validFrom: "2026-09-01", validUntil: null, previousVersionId: null,
  status: "active", publishedAt: "2026-08-25", createdBy: academicAdminId,
  sourceSystem: "legacy_academic_catalog", externalId: "UG-ENGINEERING-POLICY-V1",
  importBatchId: configurationImportId
}

// Fields on Hana's existing admission and subsequent placement
// Other enrollment/placement fields remain unchanged.
const admission = {
  tenantId: universityId, studentId: hanaStudentId,
  enrollmentNumber: "enr-2026-000145", programId: engineeringId,
  curriculumVersionId: engineeringCurriculumV1Id,
  academicPolicyVersionId: policyV1Id, admissionDate: "2026-09-10"
};
const electricalPlacement = {
  tenantId: universityId, enrollmentId: hanaEnrollmentId,
  programId: electricalId, curriculumVersionId: electricalCurriculumV1Id,
  academicPolicyVersionId: policyV1Id,
  previousPlacementId: hanaFoundationPlacementId,
  effectiveFrom: "2028-09-01", status: "active"
};
```

MongoDB supplies array \_ids, document \_ids, timestamps and \_\_v. Array
descriptions and policy description are optional and omitted above where unused.
Provenance does not mean these target handlers have been implemented.

If Hana receives Dynamics 88 (6 credits, A+, 4 points) and Mathematics 75
(3 credits, B, 3 points), GPA = (6*4 + 3*3)/9 = 3.67. Adding a 3-credit F gives
33/12 = 2.75. Practice assessments do not contribute to those official results.

A later grade-scale change creates scaleV2; a policy using it creates policyV2.
A credit-limit-only change can create policyV2 still referencing scaleV1. Neither
changes Hana's policyV1 admission or existing placement automatically. An
approved future stage may pin policyV2, retaining the previous placement. Final
result snapshots and policy transitions await later batch/controller design.
