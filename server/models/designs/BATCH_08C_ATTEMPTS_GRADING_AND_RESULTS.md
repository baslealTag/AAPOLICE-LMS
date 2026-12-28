**Purpose Of The Model (AssessmentAttemptModel):** is one student's attempt or submission, pinning the exact questions, order and rules it used.

**Purpose Of The Model (StudentAssessmentResponseModel):** is the student's answer to one item slot in an attempt.

**Purpose Of The Model (AssessmentGradingRecordModel):** is one automatic or manual score for a response, kept as a revision history.

**Purpose Of The Model (AssessmentResultModel):** is the total for one attempt, with its pending, final and release state.

**Purpose Of The Model (CourseResultModel):** is the student's versioned course grade, calculated from the assessment scheme and grading scale.

# Batch 8C: attempts, responses, grading and academic results

Status: **proposed design, 2026-12-14. Not yet agreed or implemented.**
Five new models, in order: AssessmentAttemptModel ->
StudentAssessmentResponseModel -> AssessmentGradingRecordModel ->
AssessmentResultModel -> CourseResultModel. No existing schema changes.
Depends on batch 8B and batch 2 (grading scales, policies). Catalog after
batches 4-8C: 83 models.

Conventions are as in [batch 4](BATCH_04_ADMISSION_AND_INITIAL_REGISTRATION.md).
Requirements: [EL-001](../tasks/ELEARNING_AND_ONLINE_ASSESSMENT.md).

## Model responsibilities

| Model                          | What it stores                                                                      |
| ------------------------------ | ----------------------------------------------------------------------------------- |
| AssessmentAttemptModel         | One attempt or assignment submission, with the exact questions/order/rules it used  |
| StudentAssessmentResponseModel | The student's answer to one item slot in the attempt                                |
| AssessmentGradingRecordModel   | One automatic or manual score for a response, kept as a revision history           |
| AssessmentResultModel          | The attempt's total, pending/final state and what has been released to the student  |
| CourseResultModel              | The student's versioned course grade from the scheme and grading scale              |

Students write only attempts and responses. Grading records, results and
course results are written only by instructors and the system.

## AssessmentAttemptModel fields

| Field                     | Meaning                                                                          |
| ------------------------- | -------------------------------------------------------------------------------- |
| tenantId                  | Owning OrganizationModel                                                         |
| assignmentId              | StudentAssessmentAssignmentModel                                                 |
| assessmentId / assessmentVersionId | Activity and exact version                                              |
| studentId / studentCourseRegistrationId | Copied from the assignment                                 |
| deliveryMode / paper      | online / paper / hybrid; scriptNumber and scanFilePaths for [paper exams](PAPER_ASSESSMENTS.md) |
| attemptNumber             | 1, 2, ...                                                                        |
| items                     | Embedded (no \_id): slotId, questionId (exact revision drawn), sequence, optionOrder (option or matchingRight \_ids), marks, gradingMode |
| effectiveRules            | Singleton: dueAt, timeLimitMinutes, extraMinutes, latePenalty settings, copied from version + overrides |
| startedAt                 | Server time                                                                      |
| deadlineAt                | Server-calculated: the earlier of start + time limit and the closing time        |
| submittedAt               | Server time                                                                      |
| minutesLate               | System-calculated                                                                |
| status                    | in_progress / submitted / auto_submitted / abandoned / voided, default in_progress |
| submissionKey             | Client idempotency key so a double click or retry does not submit twice           |
| lastSavedAt               | Autosave time                                                                    |
| clientAudit               | Singleton: ip, userAgent at start and submission                                 |
| voidedReason / voidedBy   | Administrative voiding (for example a misconduct decision)                       |

Random draws and shuffles happen once at start and are stored in items, so a
reload or resume shows exactly the same paper. The timer is server-side:
resuming never restarts it. A job auto-submits in_progress attempts past
deadlineAt when autoSubmitOnExpiry is yes.

Indexes: unique tenant/assignment/attemptNumber; partial unique
tenant/assignment where status in_progress (one open attempt); partial unique
tenant/submissionKey for Strings; tenant/assessmentVersion/status;
tenant/status/deadlineAt (expiry job).

## StudentAssessmentResponseModel fields

| Field                | Meaning                                                                  |
| -------------------- | ------------------------------------------------------------------------ |
| tenantId             | Owning OrganizationModel                                                 |
| attemptId / slotId   | Attempt and item slot                                                    |
| questionId           | Exact question revision answered (empty for task items)                  |
| studentId            | Copied                                                                   |
| answerMethod         | system / paper, required, no default; paper means the answer is on the sheet |
| selectedOptionIds    | ObjectId[] of option \_ids, default []                                    |
| booleanValue         | For true/false                                                           |
| numericValue         | For numerical, without the unit                                          |
| textValue            | Short answer, essay, workout or task text                                |
| blankValues          | Embedded (no \_id): blankId, value                                       |
| filePaths            | Trimmed String[], default []; private uploads, also for file_submission  |
| saveSequence         | Number incremented by every save; a stale save with a lower number is rejected |
| status               | draft / submitted, default draft                                         |
| savedAt / submittedAt| Dates                                                                    |

Responses are editable only while the attempt is in_progress and before
deadlineAt. Submitting the attempt locks every response in the same
transaction. As with form answers, only the shape matching the question type
may be filled (service check).

Indexes: unique tenant/attempt/slotId/questionId; tenant/questionId (item analysis).

## AssessmentGradingRecordModel fields

| Field              | Meaning                                                                        |
| ------------------ | ------------------------------------------------------------------------------ |
| tenantId           | Owning OrganizationModel                                                       |
| responseId / attemptId / slotId | What is graded                                                    |
| revision           | 1, 2, ... per response                                                         |
| current            | yes / no; the newest revision is yes                                           |
| method             | automatic / manual                                                             |
| graderAdapter      | Singleton for automatic: code and version of the adapter used                  |
| gradedBy / teachingAssignmentId | UserModel and the TeachingAssignment with grade permission (manual) |
| enteredBy          | UserModel who typed the mark, when not gradedBy                                |
| rubricScores       | Embedded (no \_id): criterionId, levelLabel, marks                             |
| awardedMarks / maximumMarks | Marks, never above maximum                                            |
| feedback           | multilingualOptional text                                                      |
| feedbackFilePaths  | Annotated files, default []                                                    |
| reason             | Required for revision 2 and later: why the score changed                       |
| gradedAt           | Date                                                                           |

A regrade adds a new revision and sets the previous one to current = no. It
never overwrites, so the history of every score is kept with attribution.

Indexes: unique tenant/response/revision; partial unique tenant/response where
current = yes; tenant/attempt/current; tenant/gradedBy/gradedAt.

### Manual grading queue

A response needs manual grading when its attempt item's gradingMode is manual and it
has no current grading record. The instructor queue is a query on responses of
submitted attempts without a current record, so no separate queue model.

## AssessmentResultModel fields

| Field                  | Meaning                                                                       |
| ---------------------- | ----------------------------------------------------------------------------- |
| tenantId / attemptId   | Owner and attempt (unique)                                                    |
| assignmentId / assessmentId / assessmentVersionId / studentId / studentCourseRegistrationId | Copied |
| contribution           | marked / non_marked, required, copied from the assessment                     |
| rawMarks               | Sum of current grading records                                                |
| latePenaltyMarks       | From effectiveRules and minutesLate                                           |
| awardedMarks / maximumMarks / percentage | After penalty; percentage has 2 decimals                                               |
| pendingManualItems     | Number of slots still waiting for manual grading                              |
| status                 | provisional / final / voided, default provisional                             |
| counted                | yes / no; whether this attempt is the one counted by the selection rule       |
| finalizedAt / finalizedBy | When every required item was graded and the total locked                   |
| overallFeedback        | multilingualOptional                                                          |
| release                | Singleton: marksReleasedAt, feedbackReleasedAt, correctAnswersReleasedAt     |
| history                | Embedded (no \_id): rawMarks, latePenaltyMarks, awardedMarks, resultStatus, changedAt, reason |

Automatic marks give a provisional subtotal straight away. While
pendingManualItems is above 0, the result cannot be final, and pending items
are never treated as zero. Release is separate from finalization: what the
student sees depends on the version's visibility settings and release dates.
When the selection rule is best or latest, the service updates counted on all
attempts of the assignment together.

Indexes: unique tenant/attempt; tenant/assessment/status;
tenant/studentCourseRegistration/contribution/counted.

## CourseResultModel fields

| Field                  | Meaning                                                                               |
| ---------------------- | ------------------------------------------------------------------------------------- |
| tenantId               | Owning OrganizationModel                                                              |
| studentCourseRegistrationId / studentId / courseOfferingId / courseVersionId / academicTermId | The course attempt |
| assessmentSchemeVersionId | Exact scheme used                                                                  |
| academicPolicyVersionId / gradingScaleVersionId | Exact policy and scale used                                  |
| componentScores        | Embedded (no \_id): componentId, weightPercent, score, maximum, weightedScore, contributingResultIds |
| totalScore / roundedScore | Before and after the scheme's rounding (rounded once, before band lookup)          |
| gradeBandId / specialGradeId | Embedded \_id from the grading scale                                          |
| gradeLabel / gradePoint / isPassing / countsTowardGpa | Copied from the band so history stays readable  |
| creditApplications     | Copied from the course registration: enrollmentId, requirementId, credits             |
| version / previousResultId / current | Versioned; current = yes is the live grade                             |
| status                 | draft / calculated / submitted / approved / superseded, default draft                 |
| approvedAt / approvedBy | Set by the batch 9 grade report workflow                                             |
| changeReason / gradeChangeRequestId | For versions after an approved grade change (batch 9)                    |

The five course-attempt references are always required. After draft, the policy,
scale, isPassing and countsTowardGpa are required too, and so is the scheme
unless the grade is special or imported. changeReason is required from version 2.

Only marked, counted, final assessment results contribute. A special grade
(I, W) is set by an authorized academic decision, not band matching. An
approved result is never edited; a correction creates a new version and the
old one becomes superseded. Approval and grade changes belong to batch 9, which
will reference this model; transcripts and GPA read only approved current
results.

Indexes: partial unique tenant/studentCourseRegistration where current = yes;
unique tenant/studentCourseRegistration/version; tenant/offering/status;
tenant/student/term/status.

## Example (from EL-001)

A marked quiz: item 1 multiple choice 2 marks, item 2 true/false 1 mark,
item 3 worked solution 7 marks. Hana submits at 10:20. The grader adapter
scores items 1 and 2 (3/3): the result is provisional, 3/10, with
pendingManualItems 1. The instructor awards 5/7 with feedback, so the result
becomes final at 8/10. Marks are released on Friday, as configured. The quiz
belongs to the "Quizzes" component (10%), so at the end of term it contributes
to Hana's CourseResult, which uses the scheme and the grading scale from her
pinned policy. If the same quiz were non_marked, Hana would see the same
feedback and the result would never reach the CourseResult.

## Decisions needed before writing schemas

1. Late penalty: percent per day (proposed) or a fixed deduction?
2. Can an instructor change a final assessment result after course grades are
   submitted, or must it go through a batch 9 grade change?
3. Store client IP/user agent on attempts (proposed for exams), considering
   privacy policy.
