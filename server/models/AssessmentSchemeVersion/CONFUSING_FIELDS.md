# AssessmentSchemeVersionModel: fields that might confuse you

Grade components and weights of an offering.

## 1. `components[]._id`

Assessments point here through `schemeComponentId` to say where their marks count.

## 2. `weightPercent`

All components must add up to 100 (checked in code, not in the schema).

## 3. `aggregation`, `bestN`, `dropLowest`

How several quizzes in one component are combined: sum, average, or best N, optionally dropping the lowest.

## 4. `minimumPercentRequired`

For example the final exam must reach 40% to pass, regardless of the total.

## 5. `gradingScaleVersionId`

A copy from the academic policy, for display. The policy remains the source.

## 6. Versions

After marks have counted under a published scheme, changes need a new version.
