# Paper and hybrid assessments: plan

Dec 23, 2026 · Phase 1 is built, phases 2 to 5 are not

Students write the exam on paper, and staff type the marks into the LMS. The marks then follow the same path as online exams, up to the course grade. A hybrid exam has some questions online and some on paper, with one result.

## How it works for staff

1. The teacher creates the assessment, chooses **Paper**, and sets the sitting date and the marks.
2. The teacher picks the level of detail: one total, one mark per section, or one mark per question.
3. The exam office prints the paper from the LMS, or uses the teacher's own file.
4. After the exam, staff open a list of the students and mark who was absent.
5. Staff type the marks. An empty box means "not marked yet", never 0.
6. The teacher checks the list and makes the results final. Students see them on the release date.

**Example.** A final exam has section A (20 marks) and section B (30 marks), so it has two `task` items, one in each of its `sections`. Hana gets 16 and 24. Her result is 40 of 50, or 80%. If the exam is worth 50% of the course, it adds 40 points to her course total.

## Hybrid exams

1. The teacher chooses **Hybrid** and sets each item to system or paper. Each item starts with the question's own `answerMethod`.
2. The student opens the exam and answers the online items. For the others, the screen says "Answer on your answer sheet".
3. The LMS marks the online choice questions. The items on paper wait for a person.
4. Staff type the paper marks into the same attempt.
5. The LMS adds both parts into one result, which cannot be final until every paper mark is entered.

**Example.** 20 multiple-choice marks online and 30 essay marks on paper give one result out of 50.

## Data model changes

Six existing models changed, and no new model was needed. Existing assessments stay online.

| Model | New field | Use |
| --- | --- | --- |
| `AssessmentVersionModel` | `deliveryMode`: `online`, `paper` or `hybrid`, default `online` | Fixed when the version is published. |
| `AssessmentVersionModel` | `sections[].items[].answerMethod`: `system` or `paper` | Only for hybrid: where the student answers this item. |
| `QuestionModel` | `answerMethod`: `system` or `paper`, default `system` | The teacher's default, copied to the item in a hybrid exam. |
| `AssessmentAttemptModel` | `deliveryMode` | Copied from the version. |
| `AssessmentAttemptModel` | `paper.scriptNumber` | Number on the answer sheet, if the university uses one. |
| `AssessmentAttemptModel` | `paper.scanFilePaths[]` | Private scans of the whole answer sheet. Optional. |
| `StudentAssessmentAssignmentModel` | status `absent` | The student did not come. It is neither 0 nor `excused`. |
| `AssessmentGradingRecordModel` | `enteredBy` | Who typed the mark, when it was not the person who marked the paper. |
| `StudentAssessmentResponseModel` | `answerMethod`: `system` or `paper`, required, no default | Shows that an empty answer means "on paper", not "left blank". |

When staff open mark entry, the system creates one submitted attempt per present student, with one empty response for each item. Each mark is then a normal manual grading record.

## Rules

**In code now**

- `paperPublishErrors` in [paperAssessment.js](../../services/Assessment/paperAssessment.js) refuses random questions, automatic marking and missing marks for items on paper, and a missing exam date. Paper and hybrid exams refuse late submission, because the penalty would also cut the paper marks, and more than one attempt. A full paper exam also refuses mixing. A hybrid exam must have both kinds of item and cannot show correct answers right after submission. An online exam refuses an item set to paper. The publish controller must call it.
- `markAnswer` in [questionMarking.js](../../services/Assessment/questionMarking.js) refuses an answer that is on paper. Any new automatic marker must do the same, otherwise every empty answer would get 0.

**For the controllers**

- Students cannot start or open a paper exam online. Its questions stay hidden until the teacher releases them.
- A mark is between 0 and the item's maximum.
- The online timer and automatic submission do not apply to paper. In a hybrid exam they cover only the online part.
- In a hybrid exam, only the online items are mixed, and the student cannot save an answer to an item on paper.
- When a hybrid attempt is submitted, the system adds an empty response for each item on paper. If a student did only one part, the result stays open until staff decide.
- A corrected mark adds a new revision with a reason. After the grade sheet is approved, it needs a grade change request.
- An absent student gets no mark automatically. Staff excuse them, give 0, or set a new date for a makeup exam.

## Build phases

1. **Models (done).** The fields, the publish checks, tests and documents.
2. **Mark entry.** Student list, absence, typing marks and making results final. This needs the exam controllers, which do not exist yet.
3. **Excel mark sheet.** Download the student list, fill in the marks and upload it with the existing import models. The marks need their own import target.
4. **Printing.** Print the paper and a separate answer key from the question bank.
5. **Later, if needed.** Paper versions A and B against copying, reading multiple-choice sheets by scanner, and exam rooms with invigilators.

## Decisions

| Question | Choice |
| --- | --- |
| How detailed must the marks be? | The teacher chooses a total, sections or questions. |
| Must a second person check typed marks? | Optional at first. The teacher who makes the results final is the check. |
| What does an absent student get? | No mark until someone decides. **Open:** who decides, by the university's rule. |
| Must answer sheets be scanned? | No, it is optional. |
| Can one exam have questions online and on paper? | Yes, as a hybrid exam. |
| Is the answer method set on the question or in the exam? | Both. The question has the default, and the exam decides, because one question can be used on screen and on paper. |
| Can one exam be online for some students and on paper for others? | Not at first. Create two assessments, and assign each student to only one. |
