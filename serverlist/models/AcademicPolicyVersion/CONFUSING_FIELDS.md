# AcademicPolicyVersionModel: fields that might confuse you

One version of the academic rules: credit load limits, registration rules, GPA rules, academic standing, progression and graduation rules, and which grading scale applies.

## 1. `code` + `version` + `previousVersionId`

`code` names the family (all versions of the same policy); `version` is 1, 2, 3... and every version is its own document. `previousVersionId` points to the version it replaced. Other records pin the exact version `_id`, so editing an active version would change history; create a new version instead.

## 2. Empty scope arrays

Empty `programIds`, `academicLevelIds`, `studyModeIds` or `campusIds` mean "all", not "none".

## 3. `organizationUnitId`

The unit responsible for the policy. It does not automatically apply to programs under that unit; use the scope arrays.

## 4. `maximumCredits` vs `maximumCreditsWithApproval`

Students may take up to the first freely; up to the second only with an approved overload (`overloadWorkflowDefinitionId`).

## 5. `standingRules[].priority`

Rules are checked in priority order; the first that matches decides the standing.

## 6. `maximumCgpa` is exclusive

`minimumCgpa: 1.75, maximumCgpa: 2.0` matches 1.75 up to (not including) 2.0.

## 7. `gpaRules.repeatHandling`

When a course is repeated: use the latest, the highest, or all attempts in the GPA.
