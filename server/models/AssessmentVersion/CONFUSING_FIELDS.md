# AssessmentVersionModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Four different time settings

| Field | Question |
| --- | --- |
| `availableFrom` / `availableUntil` | When is the door open? |
| `dueAt` | After when is it late? |
| `timeLimitMinutes` | How long for one attempt? |
| `lateSubmission.acceptUntil` | How long is late work accepted? |

A student who starts a 20-minute quiz 5 minutes before closing gets 5 minutes.

## 2. The slot id

`items[]._id` is stored as `slotId` in attempts, responses and marks. It names a **place** on the paper. With a pool, one slot stands for several drawn questions, so `questionId` is needed as well.

## 3. `marks` for a pool

Marks per question. `drawCount: 4` with `marks: 2` is worth 8.

## 4. Visible and marked are different

Marking may be finished while students see nothing yet. `visibility` controls that.

## 5. `attempts` here are rules

The real attempts are AssessmentAttempt records.

## 6. The access code cannot be read back

Only a hash is stored. If the code is forgotten, set a new one.

## 7. How do I set up a paper exam?

Set `deliveryMode: "paper"`. To enter one mark for the whole paper, add one `task` item. For a mark per section, add one `task` item per section. For a mark per question, add the questions. Every item needs `gradingMode: "manual"`, because the system cannot read the answers.

`timing.availableFrom` is then the time the exam starts. The online timer and `autoSubmitOnExpiry` do nothing.

## 8. `deliveryMode` and `items[].answerMethod`

`deliveryMode` is for the whole assessment. `items[].answerMethod` is for one item and is used only when `deliveryMode` is `hybrid`. For example, multiple-choice items are `system` and essay items are `paper`. It starts as the question's own `answerMethod`, and changing it here does not change the question.

In a `hybrid` assessment, `timeLimitMinutes` covers only the online part. The invigilator collects the answer sheets.

`CourseOffering.deliveryMode` has the same name but different values: `in_person`, `online` or `blended`. It says how the course is taught, not how the exam is taken.

## 9. A makeup exam is not a second attempt

Paper and hybrid assessments allow one attempt, because each student gets one printed paper. For a makeup exam, change the student's own `overrides` in StudentAssessmentAssignment.
