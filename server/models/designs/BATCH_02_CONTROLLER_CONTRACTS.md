# Batch 2 controller/service implementation plan

Recorded: 2026-10-05. Status: future implementation contracts, not implemented
controllers/endpoints. See [implemented schemas](BATCH_02_ACADEMIC_POLICIES.md)
and the [sequential roadmap](../IMPLEMENTATION_PLAN.md).

## Phase 1: shared authorization and validation

- Follow the existing global-admin / organization-admin / normal permissions
  convention in routes/middleware. No new role/access models are introduced.
- Derive tenantId and actor from trusted context. Tenant-scope every read,
  update, nested population, impact lookup and referenced object. ObjectIds
  alone do not enforce foreign keys or tenant ownership.
- AcademicLevelModel is global: check allowed levels for the program/stage,
  not a nonexistent level tenantId. All other referenced tenant-owned records
  must belong to the authorized tenant. Validate campus unit kind explicitly.
- Use field allowlists and reject unknown fields. Validate required code/name,
  finite numbers, allowed enums, dates and IDs for every entry point, including
  imports and direct update queries. Reject NaN, infinity, blank source fields,
  half-filled source identities, and foreign importBatchId references.
- Version must be a positive integer. Date intervals are [validFrom, validUntil),
  with null/absent upper bound open-ended. Validate start < end. Do not accept
  client-controlled status/publishedAt/version allocation in generic edits.
- Preserve rule/grade subdocument \_ids while editing a draft; reject duplicate
  or foreign entry IDs. Cloning a new revision assigns new subdocument IDs.
- Write AuditLogModel with actor, tenant, subject, before/after and outcome.
  No updatedBy. Defaults are not sufficient proof of approved policy.
- Use expected \_\_v for edits. Document save() optimisticConcurrency does not
  cover arbitrary updateOne/findOneAndUpdate/bulkWrite: match and increment
  revision explicitly for these operations. Return conflict on stale writes.

## Phase 2: grading-scale operations

Suggested operations (not exported implementations):

| Operation                                         | Responsibilities                                                                                    |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| createGradingScaleDraft                           | Authorized tenant family, initial version allocation, name/provenance validation                    |
| updateGradingScaleDraft                           | Draft-only allowlisted changes, expected revision, stable array IDs                                 |
| cloneGradingScaleVersion                          | Same tenant/code, successor version, predecessor, fresh nested IDs, no copied source identity       |
| publishGradingScaleVersion                        | Complete scale/range checks, validity overlap review, atomic draft-to-active/publishedAt transition |
| retireGradingScaleVersion                         | Audited new-assignment restriction while preserving referenced historical content                   |
| listGradingScaleVersions / getGradingScaleVersion | Tenant-scoped exact historical retrieval, family/version ordering                                   |
| listGradingScaleUsage                             | Policies and eventual results that pin this scale, before retirement/change                         |

Publication checks:

1. Positive finite maximumScore and maximumGradePoint, unique nonblank labels
   across bands and special grades (define case-normalized uniqueness in service).
2. At least one numeric band. Sort by minimumScore for validation, reject gaps,
   overlaps, out-of-range or zero-width bands; cover [0, maximumScore] completely.
   Lower inclusive / upper exclusive, with maximumScore included in the final band.
3. Explicit yes/no pass/GPA flags on every outcome. Grade points finite within
   0..maximumGradePoint. Require points for every GPA-counting special outcome;
   allow null/absent points only for non-GPA special outcomes.
4. Validate score-rounding mode and supported nonnegative integer precision,
   imposing a service-defined practical maximum. none ignores precision.
5. Do not infer passing from grade points or labels. Do not treat specialGrades
   as score bands. A special outcome needs authorized result-processing input.

Future score conversion accepts normalized score in 0..maximumScore, applies
scale rounding once, then resolves exactly one band. Use deterministic decimal
arithmetic for half_up and boundaries, not floating-point toFixed as the policy
implementation. Retain original/normalized score and applied scale/grade ID in
batch 8C's result design. Assessment weights belong to batch 8B, not this scale.

## Phase 3: academic-policy operations

| Operation                                             | Responsibilities                                                                    |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------- |
| createAcademicPolicyDraft / updateAcademicPolicyDraft | Explicit scopes/rules, draft-only edits, nested validation, revision checks         |
| cloneAcademicPolicyVersion                            | Allocate next family version, predecessor, exact scale, preserve old policy         |
| publishAcademicPolicyVersion                          | Validate scopes, published scale, bounds/workflows and all enabled rule families    |
| retireAcademicPolicyVersion                           | Prevent new automatic assignment, retain student/history references                 |
| listAcademicPolicyVersions / getAcademicPolicyVersion | Tenant and family filters, exact retrieval; never substitute newest                 |
| resolveAcademicPolicyForContext                       | Explicit program/stage/level/mode/campus/date compatibility and ambiguity rejection |
| listAcademicPolicyUsage                               | Enrollment/placement references and later term/result references for impact review  |

Publication/resolution checks:

- Resolve tenant-owned programs, modes, campuses and optional responsible unit.
  Check global levels against those programs. Arrays must contain unique IDs.
  Each nonempty scope must match the actual assignment context; empty arrays are
  tenant-unrestricted, never an authorization bypass. Validate integrated
  programs with their resolved stage/registration level, not arbitrary first level.
- Require the exact published scale, not a family code/current pointer. Normally
  new publication uses an active scale; retaining a retired historical scale
  requires explicit approved teach-out handling, not a silent substitution.
- Reject multiple eligible policies until the authorized caller selects a
  compatible exact ID. If none match, fail or require approved configuration;
  do not use a different tenant or a default unrelated policy. Flag overlapping
  active validity within a family; resolve teach-out/context explicitly.
- Credit bounds must be finite, nonnegative and ordered minimum <= maximum <=
  approved maximum when supplied. Individual exceptions do not come from
  editing this policy. An approved ceiling alone never grants overload.
- Exception workflows must be published, same-tenant definitions with valid
  steps/scope. If a usable underload route is absent, reject underload requests;
  if overload route or ceiling is absent, do not permit overload. For overload
  configuration require both ceiling and workflow. Reuse WorkflowInstance/Task;
  do not create AdvisorReview or CreditLimit models.
- Require all three registration yes/no flags explicitly. They cannot override
  mandatory curriculum completion or all-required prerequisites. A prior
  co-requisite pass qualifies only if its approved course/version equivalency
  meets the receiving curriculum; otherwise check concurrent final course load.
- Validate supported GPA repeat/rounding enums and integer precision. Reject
  attempts to use this field to delete results or award repeated credits twice.
- Standing priorities must be positive, unique integers; optional CGPA bounds
  are finite, ordered and compatible with the scale; term thresholds are
  nonnegative integers. All conditions in one rule are AND. Lower priority first;
  first match wins. Explicitly review rule coverage and shadowing on publication.
  Missing CGPA is unavailable, not zero. Use prior finalized probation history,
  not a newly produced recommendation, for consecutive-probation thresholds.
  No match is review-needed/no determination. dismissal_review never directly
  changes StudentModel or enrollment status.
- Progression targetStudyYear values must be unique positive integers, credits
  nonnegative, CGPA compatible with the scale. Verify against the applicable
  curriculum/stage. Batches 5/6 must define actual study-year resolution; no
  course-to-term relationship is inferred from array positions.
- Graduation bounds must be valid for the scale, with optional major threshold.
  A major threshold requires an applicable major_compulsory GPA; missing eligible
  major credits means review-needed, never division by zero or automatic pass.
  Curriculum completion and an award destination remain separate requirements.

## Phase 4: version lifecycle and student pins

Only drafts permit academic-content edits. Publishing is a guarded state
transition with audit/publishedAt; retiring preserves all published content.
Changes to labels, bands, point values, scopes or rules create new revisions.
Allocate versions safely against the unique tenant/code/version index; catch
duplicate-key conflicts and retry guarded allocation. Do not trust max()+1
without conflict handling. Predecessors belong to the same tenant/family, are
earlier revisions, and cannot form self-links or cycles. Source identity must
not be copied to the next revision; externalId identifies the imported revision.

For newly created enrollment/placement records, require a validated exact
academicPolicyVersionId through the service. The schema deliberately leaves
it optional for legacy records, not because runtime registration may guess it.

- Admission retains its initial program/curriculum/policy/date.
- Placement stores the actual resolved stage policy even when inherited.
  Check policy scopes against the placement's program/curriculum and admission's
  mode/campus; use its effective stage context, not the entry program alone.
- Updating a current policy is not a bulk update of student pins. A later
  approved stage can select a compatible different policy while retaining the
  prior stage. Existing policy transfers within the same stage require a future
  explicit effective-dated/approved transition design; do not overwrite the
  historical placement to simulate one.
- For retirement, distinguish new admissions from continued use of existing
  valid pins. A date interval governs new assignment, not retroactive deletion
  of historical rights/results. Approved teach-out must be explicit.
- Finalize progression with tenant ownership, approvals, previousPlacementId,
  predecessor end/status and next active placement atomically where supported.
  The existing partial unique index permits only one active placement per
  enrollment, not only one enrollment per student.
- Use MongoDB transactions on replica-set/sharded deployments. Standalone
  deployments need an explicit recoverable operation design. Do not claim that
  schema references alone make multi-record changes atomic.

## Phase 5: dependent runtime work, in later batches

Batch 6 StudentTermRegistration must pin the effective placement, curriculum and
policy, credits and term-specific exceptions. Check final resulting load again
at approval/enrollment under concurrency. Advisor review routes to the assigned
advisor; underload/overload workflow refs do not replace advisor assignments or
all other registration approvals. Term limits are per enrollment; any combined
limit across concurrent degrees requires separately approved rules.

Batch 8C CourseResult must retain exact scale/policy, stable Course ID, finalized
attempt ordering, grade/band or special outcome, quality points, original score,
and each receiving curriculum's credit/category application. A shared attempt
can apply to two degrees differently without duplicate assessment marks.

Calculate GPA from eligible finalized official attempts within the correct
enrollment and period. Non-GPA special outcomes do not replace eligible results.
Group repeats by stable Course ID: latest uses the most recent eligible attempt
even if worse; highest uses maximum grade points and latest as tie-break;
all includes every eligible attempt. Define the attempt chronology explicitly
(academic attempt chronology, not last document edit date) in the result design.
Keep every attempt; do not revoke prior earned-credit evidence merely because a
later failure counts for GPA. Completion evidence is a separately approved rule.

Sum quality points and eligible credits then divide once; a zero denominator
returns unavailable. Round only the final quotient using policy precision/mode;
do not average rounded semester GPAs. GPA none leaves arithmetic precision
unrounded. Standing/graduation comparisons must use one documented consistent
precision rule (the final policy-rounded GPA when rounding is enabled), not
different rounded display values. Mixed grade-point scales need explicit
approved conversion/normalization or separate GPA groups. No conversion is
implemented or implied by this batch.

Batch 10 persists academic-standing/progression/graduation decisions and uses
existing workflows where approval is required. A rule recommendation does not
by itself authorize dismissal or award a degree. Batch 11 documents must render
the historical result's pinned scale/policy and curriculum; never regrade an old
transcript through the latest scale. Approved grade changes use batch 9 history.

## Deployment and future acceptance checklist

No live migration or syncIndexes is run in this batch. Before enabling services:

- [ ] Build the new collections' indexes after checking family/source duplicates.
- [ ] Add the two nonunique enrollment/placement policy-lookup indexes through
      reviewed deployment; preserve all existing unique/history indexes.
- [ ] Create institution-approved historical policies/scales for legacy cohorts.
- [ ] Backfill enrollment and placement pins from verified context/dates, not
      automatically from today's active policy; unresolved records need review.
- [ ] Test draft edits, immutable publication, concurrent cloning/publication,
      retirement/teach-out, invalid bands, boundary and rounding cases.
- [ ] Test scope intersections, integrated levels, ambiguity and cross-tenant
      create/read/update/populate attempts at service and route layers.
- [ ] Test underload/overload approvals, no-workflow denial, final-load limits,
      all-required prerequisites and both co-requisite flag values.
- [ ] Test repeat modes, fails, special outcomes, unavailable GPA, credit
      recognition, concurrent-degree applications and incompatible scales.
- [ ] Test ordered standing rules, no match, probation history, progression,
      major GPA and non-award entry stages without automatic status mutation.
- [ ] Add import target fields and registered executor handlers only after these
      service validators exist. Existing student-admission import handlers do
      not yet resolve the new policy pin; schema presence is not import support.
- [ ] Test historical result/transcript preservation after new revisions.

Current schema/isolated-database tests verify fields, refs, enums, array IDs,
index build/uniqueness, historical pins and preserved one-active-placement
constraint. They do not claim the planned business engine is implemented.
