# AssessmentVersionModel: fields that might confuse you

The published setup of an assessment.

## 1. `items[]._id` is the slot id

Attempts, responses and grading refer to an item by this id (`slotId`).

## 2. `kind`

`question` = one fixed question revision. `pool` = draw `drawCount` random questions from a bank when the attempt starts. `task` = a written/file assignment with no bank question (`taskPrompt`).

## 3. Three different times

`timing.availableFrom/Until` = when students can open it. `dueAt` = deadline. `timeLimitMinutes` = how long one attempt lasts after starting.

## 4. `visibility`

When students see marks, feedback and correct answers. Separate from grading being finished.

## 5. `attempts.selection`

Which attempt counts when several are allowed: best, latest, first or average.

## 6. `audience.classGroupIds`

Empty means all enrolled students.

## 7. `accessCodeHash`

Hidden by default; stores a hash, never the code itself.

## 8. Published = frozen

Corrections create a new version.
