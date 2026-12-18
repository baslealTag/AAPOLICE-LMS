# GradingScaleVersionModel: fields that might confuse you

One version of a grading scale: score bands (A, B, C...) with grade points, and special grades (I, W...).

## 1. `code` + `version` + `previousVersionId`

`code` names the family (all versions of the same grading scale); `version` is 1, 2, 3... and every version is its own document. `previousVersionId` points to the version it replaced. Other records pin the exact version `_id`, so editing an active version would change history; create a new version instead.

## 2. Band bounds

`minimumScore` is included, `maximumScore` is excluded, except the top band which includes the scale's `maximumScore` (100).

## 3. `bands` vs `specialGrades`

Bands come from the score. Special grades (I, W, NG) are set by a decision and may have no grade point.

## 4. `isPassing` vs `countsTowardGpa`

A grade can pass without counting in the GPA (for example a pass/fail course).

## 5. `scoreRounding`

Applied once to the total before choosing the band.
