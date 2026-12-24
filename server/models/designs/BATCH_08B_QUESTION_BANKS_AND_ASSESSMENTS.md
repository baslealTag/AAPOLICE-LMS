**Purpose Of The Model (QuestionBankModel):** is a department collection of reusable questions with access rules.

**Purpose Of The Model (QuestionModel):** is one revision of a question: its content, options, marks and private answer key and rubric.

**Purpose Of The Model (AssessmentSchemeVersionModel):** is the versioned list of grade components and weights for an offering, such as quizzes 10% and final exam 50%.

**Purpose Of The Model (AssessmentModel):** is the stable activity: an assignment, test, examination, quiz or practice, marked or not.

**Purpose Of The Model (AssessmentVersionModel):** is the immutable published setup of an assessment: items, timing, attempts and release rules.

**Purpose Of The Model (StudentAssessmentAssignmentModel):** is one enrolled student receiving one published assessment version, with any individual overrides.

# Batch 8B: question banks, assessment definition and publication

Status: **proposed design, 2026-12-14. Not yet agreed or implemented.**
Six new models, in order: QuestionBankModel -> QuestionModel ->
AssessmentSchemeVersionModel -> AssessmentModel ->
AssessmentVersionModel -> StudentAssessmentAssignmentModel. No existing schema
changes. Depends on batches 2, 5, 6 and 8A. Catalog after batches 4-8B: 78 models.

Updated 2026-12-22: QuestionTypeModel was removed and its list moved into
QuestionModel.type. The model totals in the batch 8B and 8C documents still
count it.

Conventions are as in [batch 4](BATCH_04_ADMISSION_AND_INITIAL_REGISTRATION.md).
Requirements: [EL-001](../tasks/ELEARNING_AND_ONLINE_ASSESSMENT.md).

## Model responsibilities

| Model                            | What it stores                                                                     |
| -------------------------------- | ---------------------------------------------------------------------------------- |
| QuestionBankModel                | A tenant collection of reusable questions with access rules                        |
| QuestionModel                    | One revision of a question: content, options, private key/rubric, marks            |
| AssessmentSchemeVersionModel     | Versioned components and weights of an offering's grade (quizzes 10%, final 50%)  |
| AssessmentModel                  | The stable activity: a quiz, assignment, test, exam or practice                    |
| AssessmentVersionModel           | Immutable published configuration: items, timing, attempts, release rules          |
| StudentAssessmentAssignmentModel | One student receiving one assessment, with individual overrides                    |

One engine for all activity kinds: no AssignmentModel, QuizModel or ExamModel.

## From question to one class

| Step | Who | Model |
| --- | --- | --- |
| Open the course and its classes | Department | CourseOfferingModel, StudentClassGroupModel |
| Enroll the students | Department | StudentCourseRegistrationModel |
| Give the teacher the course and class | Department | TeachingAssignmentModel |
| Set the grade plan, such as midterm 30% | Teacher | AssessmentSchemeVersionModel |
| Write questions in the private bank, or use a shared one | Teacher | QuestionBankModel, QuestionModel |
| Create the exam and link it to the 30% | Teacher | AssessmentModel |
| Add sections, questions, marks, date and rules | Teacher | AssessmentVersionModel |
| Choose the class: `audience.classGroupIds` | Teacher | AssessmentVersionModel |
| Approve, when needed | Approver | WorkflowInstanceModel, WorkflowTaskModel |
| Publish | Teacher | AssessmentVersionModel |
| Give the exam to each student of the class | System | StudentAssessmentAssignmentModel |
| Start and answer | Student | AssessmentAttemptModel, StudentAssessmentResponseModel |
| Mark | System and teacher | AssessmentGradingRecordModel |
| Total of the exam, then the course grade | System | AssessmentResultModel, CourseResultModel |

An empty `classGroupIds` means every student of the course. Two classes with
the same exam are two entries in the list. Two classes with different exams need
one AssessmentModel each.

## Private data rule

Answer keys, accepted blank answers, rubrics and explanations use
`select: false` (the same pattern as UserModel.passwordHash) and live in their
own singleton fields, so a normal query never sends them to a student. Release
to students follows the assessment version's visibility settings only.
referenceAnswer is hidden the same way, but it is for the examiner and is never
released to a student.

## Question types

QuestionModel.type is one of single_choice, multiple_choice, true_false,
fill_blank, numerical, matching, ordering, ordering_choice, short_answer,
essay, file_submission, workout or description. "description" is an
instruction-only block with no answer and no marks. Each type's name,
answer key, answer form, comparison and grading modes are in
`utils/questionTypes.js`, and the marking is in
`services/Assessment/questionMarking.js`. See the
[full table](../Question/README.md#question-types).

Fields and rules of matching, ordering and ordering_choice are in
[their own plan](MATCHING_AND_ORDERING_QUESTIONS.md).

## QuestionBankModel fields

| Field              | Meaning                                                                           |
| ------------------ | --------------------------------------------------------------------------------- |
| tenantId           | Owning OrganizationModel                                                          |
| code / name / description | Trimmed lowercase unique code; multilingual name/description               |
| ownerUnitId        | OrganizationUnitModel (usually the department)                                    |
| courseIds          | CourseModel[] the bank serves, default [] (any course of the owner unit)          |
| access             | Embedded, default []: userPositionId, role owner / editor / viewer                |
| shareWithUnit      | yes / no, default no; yes lets every course-eligible position in ownerUnit view   |
| status             | active / archived, default active                                                 |

Indexes: unique tenant/code; tenant/ownerUnit/status; tenant/courseIds;
tenant/"access.userPositionId".

## QuestionModel fields

Each document is one revision. familyId groups the revisions of one question.

| Field                  | Meaning                                                                    |
| ---------------------- | -------------------------------------------------------------------------- |
| tenantId / bankId      | Owner and QuestionBankModel                                                |
| familyId / version / previousVersionId | Revision identity                                         |
| type                   | One of the question types above, required                                  |
| questionLang           | en / am / or / ti / so / af, required; all texts below are in this language |
| answerMethod           | system / paper, default system; copied to the items of a hybrid assessment |
| stem                   | Question text, required                                                    |
| stemFilePaths          | Images or attachments, default []                                          |
| options                | Embedded with automatic \_id: label (required text), filePath, sequence |
| blanks                 | Embedded with automatic \_id: label (text)                                 |
| lines / matchingLeft / matchingRight | Embedded with automatic \_id: label (required text), filePath |
| configuration          | Singleton (no \_id): minSelections, maxSelections, shuffleOptions, allowOptionReuse, unit, maxWords, allowedMimeTypes, maxFiles, maxFileSizeBytes. Limits are whole numbers; maximums are 1 or more, empty for no limit |
| answerKey              | select:false singleton: correctOptionIds, correctBoolean, blankAnswers[] (blankId, acceptedValues, caseSensitive, numericTolerance), numericalAnswer (value, tolerance), correctPairs[] (leftId, rightId), acceptedOrders[] (lineIds) |
| referenceAnswer        | select:false singleton for the examiner only: text, keyPoints[]           |
| rubric                 | select:false embedded: \_id, criterion (text), maxMarks, levels[] (label, marks, description) |
| explanation            | select:false worked solution text                          |
| defaultMarks           | Number                                                                     |
| scoring                | Singleton: partialCredit none / proportional, negativeMarksPerWrong (default 0) |
| gradingMode            | automatic / manual, default from the type when it allows only one          |
| difficulty / tags      | very_easy / easy / medium / hard / very_hard; trimmed lowercase String[]   |
| courseIds / learningOutcomeIds | Where it is relevant                                               |
| status                 | draft / published / retired, default draft                                 |
| publishedAt            | Date                                                                       |

Option and blank \_ids are stable inside a revision, so responses can store
them. Fill-in blanks are automatic only when acceptedValues are configured;
otherwise gradingMode is manual. A published revision is never edited: a
change creates version + 1, and assessments keep pointing at the revision they
published with.

Indexes: unique tenant/familyId/version; tenant/bank/status/type;
tenant/bank/tags; tenant/courseIds/status.

## AssessmentSchemeVersionModel fields

| Field                  | Meaning                                                                        |
| ---------------------- | ------------------------------------------------------------------------------ |
| tenantId / courseOfferingId | Owner and offering                                                        |
| version / previousVersionId | Revision identity                                                         |
| components             | Embedded with automatic \_id, see below                                        |
| rounding               | Singleton: mode half_up / down / none, decimals                               |
| gradingScaleVersionId  | Copied from the pinned academic policy, for display and checks                |
| workflowDefinitionId / workflowInstanceId | Optional department approval                                 |
| status                 | draft / pending_approval / published / superseded, default draft               |
| publishedAt            | Date                                                                           |

components[]: code, name (multilingualRequired), category (assignment / quiz /
test / midterm / final_exam / project / lab / participation / other),
weightPercent, aggregation (sum / average / best_n), bestN, dropLowest,
minimumPercentRequired (for example the final exam must reach 40%), required
yes/no. Weights must total 100 (service check). Once a marked result is
counted under a published scheme, a change needs a new version and approval.

Indexes: unique tenant/offering/version; partial unique tenant/offering where
status published.

## AssessmentModel fields

| Field                     | Meaning                                                                 |
| ------------------------- | ----------------------------------------------------------------------- |
| tenantId / eLearningCourseId / courseOfferingId | Owner, workspace and offering                     |
| code / title              | Unique per offering; multilingualRequired                               |
| purpose                   | assignment / test / examination / quiz / practice / other               |
| contribution              | marked / non_marked                                                     |
| assessmentSchemeVersionId / schemeComponentId | Required when marked: where it counts               |
| teachingPlanUnitId        | Optional unit in the teaching plan                                      |
| currentVersionId          | Live AssessmentVersionModel                                             |
| status                    | draft / active / archived / cancelled, default draft                    |
| teachingAssignmentId      | Author, proving manageAssessments permission                            |

Purpose and contribution are separate, so a quiz can be marked or practice.
Non-marked results never reach the course result.

Indexes: unique tenant/offering/code; tenant/offering/status/purpose;
tenant/schemeComponentId.

## AssessmentVersionModel fields

| Field              | Meaning                                                                               |
| ------------------ | ------------------------------------------------------------------------------------- |
| tenantId / assessmentId | Owner and activity                                                               |
| version / previousVersionId | Revision identity                                                            |
| deliveryMode       | online / paper / hybrid, default online; see [the paper plan](PAPER_ASSESSMENTS.md)    |
| instructions / instructionFilePaths | multilingualOptional and uploads                                     |
| sections           | Embedded with automatic \_id, default []: title, instructions, types (question types it accepts); shown in list order |
| items              | Embedded with automatic \_id (the slot id), see below                                 |
| totalMarks / passingMarks | Set by the teacher, items must add up to it / optional                         |
| shuffleItems / shuffleOptions | yes / no                                                                    |
| timing             | Singleton: availableFrom, availableUntil, dueAt, timeLimitMinutes, autoSubmitOnExpiry |
| lateSubmission     | Singleton: allowed yes/no, acceptUntil, penaltyPercentPerDay, maxPenaltyPercent       |
| attempts           | Singleton: maximumAttempts (default 1), selection best / latest / first / average, cooldownMinutes |
| submission         | Singleton: allowedMimeTypes, maxFiles, maxFileSizeBytes, maxWords (for task items)   |
| visibility         | Singleton: marks, feedback, correctAnswers each as after_submission / after_grading / at_date / never, with a releaseAt date |
| audience           | Singleton: classGroupIds (default [] = all enrolled students)                         |
| accessCodeHash     | select:false optional exam access code hash                                           |
| workflowDefinitionId / workflowInstanceId | Optional publication approval (for example exams)            |
| status             | draft / pending_approval / published / superseded / withdrawn, default draft          |
| publishedAt / publishedBy | Date and UserModel                                                             |

sections[].items[] (each section holds its own items): sequence, kind (question / pool / task), answerMethod (system /
paper, only for a hybrid assessment), questionId (exact
revision, for question), pool singleton (bankId, tags, difficulty, types,
drawCount, source bank / picked, questionIds, one per difficulty; see [the plan](EXAM_RANDOMIZATION.md)), taskPrompt (multilingualRequired, for a text/file
assignment with no bank question), taskResponseShape (text / files /
text_and_files), marks (per drawn question for a pool), gradingMode,
required yes/no.

Availability, due date and time limit are separate, as EL-001 asks. A
published version is immutable; a correction creates a new version, and only
students who have not started move to it (service rule).

Indexes: unique tenant/assessment/version; tenant/assessment/status;
tenant/"timing.availableFrom"/status.

## StudentAssessmentAssignmentModel fields

| Field                     | Meaning                                                                  |
| ------------------------- | ------------------------------------------------------------------------ |
| tenantId                  | Owning OrganizationModel                                                 |
| assessmentId / assessmentVersionId | Activity and exact version assigned                             |
| studentId / studentCourseRegistrationId | Student and the enrollment that entitles them              |
| courseOfferingId / classGroupId | Copied for indexing                                                |
| overrides                 | Singleton (no \_id): availableFrom, availableUntil, dueAt, extraMinutes, maximumAttempts, reason, approvedBy, approvedAt |
| attemptsUsed              | System counter                                                           |
| status                    | assigned / excused / absent / revoked / completed, default assigned               |
| current                   | yes / no; no when replaced by an assignment to a newer version            |
| assignedAt / assignedBy   | Date and UserModel (or system on publication)                            |
| revokedReason             | multilingualOptional                                                     |

Publishing resolves the audience into one assignment per enrolled student.
**Proposed rules:** a late enrollment gets assignments for assessments still
open; a drop revokes assignments with no submitted attempt and keeps the rest
for history; a class transfer keeps existing assignments. Overrides
(accommodation, extension) are audited and need an instructor with
manageAssessments or a dedicated accommodation permission.

Indexes: partial unique tenant/assessment/student where current = yes;
tenant/student/status/"overrides.dueAt"; tenant/assessmentVersion/status;
tenant/studentCourseRegistration.

## Decisions needed before writing schemas

1. Question banks: **decided 2026-12-23.** A teacher's own questions go in
   their private bank, which they can share later. Departments also have banks.
2. Attempt selection and late-penalty defaults.
3. Late enrollment and drop rules above.
4. Which assessments need publication approval (proposed: examinations only)?
