# EL-001: E-learning and online assessment

Recorded: 2026-10-02.
Status: planned; requirements recorded; schema design and implementation pending
agreement. Related documents:
[Model implementation roadmap](../IMPLEMENTATION_PLAN.md) and
[REG-001: Student registration and enrollment](REGISTRATION_AND_ENROLLMENT.md).

## Goal and integration

Provide course-linked learning materials, assignments, tests, examinations,
quizzes, and practice activities. The module supports marked/non-marked work,
question banks, mixed automatic/manual grading, and controlled release of
results and feedback. It complements initial admission, periodic registration,
course enrollment, advising, and academic administration.

The e-learning workspace belongs to an actual CourseOffering rather than a
second academic Course identity. It identifies the tenant, academic period,
course/version, and class/section context. Instructors act through authorized
TeachingAssignment records tied to eligible UserPosition appointments. Student
access follows StudentCourseRegistration and assigned assessment records.
Concurrent-degree students retain one underlying enrolled course attempt where
that course is shared, with credit application handled by academic registration
and recognition rules.

## Course environment and materials

- Instructors manage reading materials, course notes, documents, links, and other
  learning resources associated with their course offering.
- Resources can be drafted, published, scheduled, revised, or withdrawn with
  explicit availability and audience rules.
- Students access only the published materials and activities available to them
  through their enrolled courses.
- Uploaded resources and submitted work use direct String media paths with
  upload-field comments, following the existing project convention.
- CourseTeachingPlanModel records teaching topics, outcomes, and delivery plans;
  CourseLearningMaterialModel stores the actual resources. These are distinct
  from assessments and from physical LearningSpaceModel classrooms/laboratories.

## Shared assignments, tests, examinations, and quizzes

Use one AssessmentModel for the activity and AssessmentVersionModel for its
published configuration. Supported purposes include assignment, test,
examination, quiz, practice, and other agreed course-based assessment categories.
An assignment can be a text/file task without requiring a reusable question-bank
entry; its task prompt and submission requirements are still pinned in the
published version and use the common attempt/response structure.

Instructors configure instructions, availability, deadlines, submission modes,
allowed files where applicable, maximum marks, question selection, grading
methods, attempt allowances, scoring rules, and result/feedback visibility.
Timed tests additionally configure time limits and submission/expiry behavior.
Availability dates, due dates, and per-attempt time limits are separate concepts.

Marked work requires grading and contributes to the course's configured
assessment scheme. Non-marked work supports practice and learning activities;
it may still produce automatic scores or instructor feedback, but it must not
contribute to official course grades, GPA, or transcripts. Purpose and grade
contribution are configured separately, so a quiz can be either marked or
non-marked.

The dedicated quiz feature is an assessment UI/workflow using the same bank,
question types, attempt, response, grading, and result records. Tests and
examinations also use the shared engine. Separate AssignmentModel, TestModel,
ExaminationModel, and QuizModel collections are not planned initially.

## Question banks and extensible types

Each teacher has a private question bank for their own questions, and can share
it later. The steps from writing a question to examining one class are in
[batch 8B](../designs/BATCH_08B_QUESTION_BANKS_AND_ASSESSMENTS.md#from-question-to-one-class).

QuestionBankModel groups reusable questions with tenant and permitted teaching
scope. QuestionModel stores versioned question content and its `type`. Supported initial capabilities include:

| Question format | Response and grading behavior |
| --- | --- |
| Multiple choice / choice | Stable option IDs; single or multiple selections as configured; automatic scoring against a private answer key, with explicit partial-credit rules where allowed |
| True/false | Boolean or stable choice response; automatic scoring against a private key |
| Fill in the blank | Text for identified blanks; automatic matching only when explicitly configured with suitable matching/normalization rules; otherwise manual review |
| Short answer / written response | Text response, with instructor review where interpretation is required |
| Description / essay | Extended written response and instructor grading/feedback; distinguish an answerable essay from an instruction-only description block |
| Numerical answer | One number, right within a tolerance; the unit is only shown; automatic scoring |
| File submission | Uploaded files within the question's limits on type, number and size; instructor marks them |
| Matching | One answer for each item on the left; automatic scoring by correct pairs |
| Ordering lines or paragraphs | Lines moved into order, or one option such as 2, 4, 1, 3; automatic scoring |
| Workout / problem solving | Written solution, structured work, or file attachments; instructor review and optional rubric |
| Other instructor-defined format | Validated configuration for a supported response renderer, initially allowing manual grading; specialized automatic grading needs an approved adapter |

`utils/questionTypes.js` lists the types with their answer form and supported
grading. The type selects an approved renderer and grading implementation. New
types can be introduced without restructuring the core assessment records, but
specialized response capture and automatic grading still require corresponding
application code. Instructors must not store arbitrary executable grading code
in question configuration.

Question keys, matching rules that disclose expected answers, and private rubrics
must be separated from student-visible payloads. The examiner's reference answer
is never released to students. Correct-answer release follows
the configured assessment visibility policy. Editing a published question creates
a new revision; it cannot change a question already used in a submitted or
ongoing attempt.

Registration FormDefinition/FormSubmission remain the shared mechanism for
administrative questionnaires. Assessment questions use this dedicated question
bank, response, and scoring structure so registration forms do not acquire
answer-key, timing, and grading responsibilities.

## Assignment, scheduling, and attempts

StudentAssessmentAssignmentModel identifies which enrolled students receive a
published assessment version. An instructor may select a course section/class
or eligible students; publication resolves the intended student assignments.
Define how late enrollments, add/drop, and class transfers affect assignment
eligibility before implementation.

Assignments can carry individual availability, deadline, allowed-attempt, or
time-extension overrides with authorized attribution and audit. Shared defaults
come from the published assessment version. Student assignments and teaching
assignments are separate records with different purposes.

AssessmentAttemptModel tracks the actual start, deadline, completion/submission,
and attempt number. It pins the assessment/question revisions, question selection,
ordering, item marks, and effective rules used for that attempt. Any randomized
selection/order must be reproducible from the saved attempt, not redrawn on each
page load. Reconnection/resume uses saved answers and the original server-managed
deadline rather than restarting the timer.

StudentAssessmentResponseModel stores typed answers and submission attachments
for each question or task slot. Draft/autosaved responses remain editable only
while the attempt policy allows it. Final submission/automatic expiry must lock
the submitted content, handle retries safely, and avoid duplicate attempts.

### Randomization

An exam can give everyone the same questions in a different order, or draw
questions from pools by difficulty. Each student gets the same number of
questions and marks from each difficulty. An exam can have sections, each with
its own instructions, question types and allocation. See the
[plan](../designs/EXAM_RANDOMIZATION.md).

### Paper and hybrid assessments

An assessment can be online, on paper, or hybrid with some items online and some
on paper. Staff enter the marks for paper answers, and they count like any other
result. A hybrid assessment keeps one attempt and one result. See the
[plan](../designs/PAPER_ASSESSMENTS.md).

## Automatic/manual grading, marks, results, and feedback

Automatic grading evaluates only supported questions with configured keys and
rules. Manual grading supports awarded marks, instructor identity, rubric use,
feedback, and permitted corrections. Question-level grading mode governs the
action, so one assessment can include both modes.

AssessmentGradingRecordModel records the score and feedback for a response,
whether produced automatically or by an instructor, with the applicable
key/rule/rubric revision and regrading history. Marks must respect the item's
maximum and published scoring/penalty rules. Student-written responses must not
be allowed to update instructor/system grading records.
Regrading creates an attributed score revision, preserving the earlier score
and explaining the correction rather than erasing its history.

AssessmentResultModel aggregates the attempt. Automatic marks can produce a
provisional subtotal immediately, while required manual responses remain pending.
Pending manual scores must not silently become zero or cause the result to be
released as final. Finalization calculates the total after all required grading
is complete, using the pinned rules.

Result visibility is independent of finalization: release of marks, feedback,
correct answers, or worked solutions can occur at configured times and may differ.
AssessmentSchemeVersionModel defines course components/weights, attempt-selection
rules, contribution settings, rounding, and other agreed aggregation rules.
CourseResultModel stores the resulting academic grade with the applicable grading
scale and approved result history. Marked assessments contribute under those
rules; non-marked work contributes nothing to the official grade.

GradeReportSubmissionModel and GradeChangeRequestModel govern official result
submission/correction through the existing workflows. Approved changes to an
official course result must update affected academic aggregates and supersede
affected issued academic-document revisions under the planned document rules.
Draft grading changes and practice scores do not trigger official transcript
changes by themselves.

## Required lifecycle

1. Instructor creates an assignment, test, examination, quiz, or practice activity.
2. Instructor chooses the purpose and marked/non-marked contribution settings.
3. Instructor adds task prompts or selects/adds question revisions from a bank.
4. Instructor configures marks, automatic answer keys, manual rubrics, timing,
   submission requirements, and release rules.
5. Instructor publishes an immutable assessment version and assigns it to the
   intended enrolled students, following any configured publication approvals.
6. Student accesses the assigned version, starts an allowed attempt, saves work,
   and submits before the applicable deadline or under the configured late rules.
7. System automatically evaluates supported objective responses.
8. Responses requiring interpretation enter the instructor's manual-review queue.
9. Instructor awards marks and feedback for the applicable responses.
10. System finalizes the attempt result under the configured scoring rules and
    applies any marked contribution under the course assessment scheme.
11. Student views only the marks, feedback, and answer explanations released by
    the configured visibility policy.

Example: a marked quiz has a 2-mark multiple-choice item, a 1-mark true/false item,
and a 7-mark worked-solution item. The system scores the first two responses and
shows the instructor that the total is awaiting manual grading. The instructor
awards 5/7 for the worked solution and provides feedback. The final result is
calculated from all three scores and released at the configured time. The same
quiz configured as non-marked can produce the same learning feedback while
contributing zero to the course grade.

## Capability-to-model mapping

| Requested capability | Proposed model/module |
| --- | --- |
| E-learning course | ELearningCourseModel linked to CourseOfferingModel |
| Learning material, reading material, notes, documents/resources | CourseLearningMaterialModel |
| Teaching plan | CourseTeachingPlanModel |
| Assignment, assessment, test, examination, quiz, practice activity | AssessmentModel plus AssessmentVersionModel; dedicated UI views reuse the same engine |
| Assignment instructions/deadline/submission rules | AssessmentVersionModel plus assigned-student overrides |
| Question bank | QuestionBankModel |
| Question and its published revisions | Versioned QuestionModel |
| Question type and extension contracts | QuestionModel.type and utils/questionTypes.js, plus approved renderer/grader adapters |
| Multiple choice, true/false, fill-in, written/essay, workout, custom formats | Shared QuestionModel with type-specific configuration and response contracts |
| Publication and scheduling | AssessmentVersionModel publication/availability and StudentAssessmentAssignmentModel |
| Student assessment assignment | StudentAssessmentAssignmentModel |
| Assessment attempt and assignment submission | AssessmentAttemptModel |
| Student answer/response and uploaded solution | StudentAssessmentResponseModel |
| Automatic grading and manual grading | Grading services/adapters producing AssessmentGradingRecordModel |
| Assignment grading and assessment marks/scoring | AssessmentGradingRecordModel plus pinned item/rubric/scoring rules |
| Assessment feedback | Grading-record feedback and result-level feedback with visibility controls |
| Assessment result | AssessmentResultModel |
| Contribution to the academic course result | AssessmentSchemeVersionModel and CourseResultModel |

## Acceptance criteria for future implementation

- [ ] Students reach materials/activities through their eligible enrolled courses.
- [ ] Authorized course instructors publish learning resources and assessments.
- [ ] Assignments support instructions, timing, marks, files, and marked/non-marked
      contribution settings.
- [ ] Tests, examinations, quizzes, and practice activities share question banks
      and the assessment engine.
- [ ] All requested initial question formats have defined response and grading
      behavior, including manual fill-in grading when matching is inappropriate.
- [ ] One assessment can mix automatic and manual grading without losing either
      score path or releasing an incomplete total.
- [ ] Future question types use configuration contracts and reviewed adapters
      while preserving existing attempt/response records.
- [ ] Published question/assessment revisions and actual attempt selection/order
      remain reproducible after subsequent edits.
- [ ] Server timing, attempts, autosave/resume, submission locking, and retries
      behave consistently under concurrent requests.
- [ ] Paper and hybrid assessments record staff-entered marks, and an absent
      student or an empty mark never becomes zero without a decision.
- [ ] Individual assigned-student overrides are scoped and recorded.
- [ ] Keys and grading-only information stay outside student-visible payloads
      until explicit release rules allow the relevant information.
- [ ] Instructor grading, feedback, and corrections preserve attribution/history.
- [ ] Non-marked results never contribute to official grades/GPA/transcripts.
- [ ] Marked results integrate with course schemes, grade reports, official-result
      corrections, and academic document revision rules.
- [ ] Tenant ownership, course access, audit records, notifications, and file paths
      follow the existing system conventions.

## Details to settle during schema design

Question version identity and custom-format contracts; attempt-count and
best/latest-result policies; partial/negative marking and rounding; late-submission
and auto-expiry behavior; grade/feedback/key release; instructor correction and
official approval boundaries; accommodation authority; and enrollment changes
during assessment availability need specific policy choices before schema and
service contracts are implemented.
