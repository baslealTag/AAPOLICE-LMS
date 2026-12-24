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

`sections[].items[]._id` is stored as `slotId` in attempts, responses and marks. It names a **place** on the paper. With a pool, one slot stands for several drawn questions, so `questionId` is needed as well.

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

## 8. `deliveryMode` and `sections[].items[].answerMethod`

`deliveryMode` is for the whole assessment. `sections[].items[].answerMethod` is for one item and is used only when `deliveryMode` is `hybrid`. For example, multiple-choice items are `system` and essay items are `paper`. It starts as the question's own `answerMethod`, and changing it here does not change the question.

In a `hybrid` assessment, `timeLimitMinutes` covers only the online part. The invigilator collects the answer sheets.

`CourseOffering.deliveryMode` has the same name but different values: `in_person`, `online` or `blended`. It says how the course is taught, not how the exam is taken.

## 9. A makeup exam is not a second attempt

Paper and hybrid assessments allow one attempt, because each student gets one printed paper. For a makeup exam, change the student's own `overrides` in StudentAssessmentAssignment.

## 10. Two ways to make each exam different

| | Same questions, mixed | Pool by difficulty |
| --- | --- | --- |
| Items | `kind: "question"` | `kind: "pool"`, one for each difficulty |
| Each student gets | The same questions in another order | Different questions, the same number from each difficulty |
| Setting | `shuffleItems: "yes"` | `pool.drawCount` |
| Marks | For each question | For each difficulty |

There is no field that names the method: it follows from the items. One exam can use both.

## 11. Sections, groups and `sequence`

| | `sections[]` | A `description` item |
| --- | --- | --- |
| Used for | A part of the exam, such as "Part 1: True or false" | A text inside a part, such as a reading passage |
| Has a title and marks | Yes | No |
| Questions leave it when mixed | Never | Never: they mix only between it and the next one |

The items live inside their section, as `sections[0].items`, `sections[1].items` and so on. The order of the exam is the order of `sections[]`, then `sequence` inside each section. A `description` item never moves. An exam without parts is one section, whose title may stay empty.

## 12. `pool.questionIds` is filled by the server

With `source: "bank"`, it is empty in a draft and filled at publishing. A question added to the bank later is not in the exam, so students who start late are treated the same. When you copy a version to correct it, `bank` pools are filled again.

## 13. Why the allocation is set in each section

A row such as "5 easy questions" could draw 4 true or false questions for one student and none for another. With the row inside a section that accepts only `true_false`, every student gets the same number of questions and marks in each part. The row does not need its own `types`: it uses the types of its section.

## 14. Showing an attempt with its sections

The attempt does not store the section, because its `slotId` leads to the item, and the item sits inside its section. Use `attemptSections(version, attempt.items)` from [examBuilder.js](../../services/Assessment/examBuilder.js). When you copy a version to correct it, keep the `_id` of each item, or the old attempts lose their slots.
