# AssessmentVersionModel

The full setup of an assessment: questions, marks, opening times, time limit, attempts, lateness and what students see afterwards. It is frozen when published.

## Who uses it and when

- **The instructor** builds and publishes it.
- **The attempt service** reads all rules from it.

## Example

```js
{ assessmentId: quiz1, version: 1, totalMarks: 10,
  items: [ { sequence: 1, kind: "question", questionId: q17v2, marks: 2, gradingMode: "automatic" },
           { sequence: 2, kind: "pool", pool: { bankId: math201Bank, difficulty: "easy", tags: ["integrals"], drawCount: 4 }, marks: 2 } ],
  timing: { availableFrom: "2026-09-20T05:00Z", availableUntil: "2026-09-20T15:00Z", timeLimitMinutes: 20 },
  attempts: { maximumAttempts: 1 }, visibility: { marks: "after_grading", correctAnswers: "never" }, status: "published" }
```
Total: 1 × 2 marks + 4 drawn questions × 2 marks = 10.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `assessmentId` | id of [AssessmentModel](../Assessment/README.md) |  |  | The assessment. |
| `version` | number |  | `1` | Version number, starting at 1. |
| `previousVersionId` | id of [AssessmentVersionModel](../AssessmentVersion/README.md) |  |  | The version it replaces. |
| `deliveryMode` | `online` \| `paper` \| `hybrid` |  | `online` | `online` = taken on screen. `paper` = written by hand, and staff enter the marks. `hybrid` = some items online and some on paper. |
| `instructions` | Amharic + English text |  |  | Text shown before starting. |
| `instructionFilePaths[]` | list of: text |  |  | Files shown with the instructions. |
| `sections[]` | list of objects, see below |  |  | Parts of the exam, such as "Part 1: True or false", in the order of the list. Each section holds its own `items[]`. An exam without parts has one section. |
| `totalMarks` | number |  |  | Total of the exam, typed by the teacher. Publishing checks that the items add up to it. |
| `passingMarks` | number |  |  | Marks needed to pass, if any. |
| `shuffleItems` | `yes` \| `no` |  | `no` | Whether to mix the order of questions, inside each section. |
| `shuffleOptions` | `yes` \| `no` |  | `no` | Whether to mix the order of choices. A question can refuse with its own `shuffleOptions: "no"`. |
| `timing` | object, see below |  |  | When it can be taken, and for how long. |
| `lateSubmission` | object, see below |  |  | Rules for late work. |
| `attempts` | object, see below |  |  | How often it may be taken. |
| `submission` | object, see below |  |  | Limits on handed-in work, for `task` items. |
| `visibility` | object, see below |  |  | What students see, and when. |
| `audience` | object, see below |  |  | Who takes it. |
| `accessCodeHash` | text (hidden from queries by default) |  |  | Hash of the exam code. **Hidden** from normal queries. |
| `workflowDefinitionId` | id of [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |  |  | Approval route before publishing, for example for exams. |
| `workflowInstanceId` | id of [WorkflowInstanceModel](../WorkflowInstance/README.md) |  |  | The running approval. |
| `status` | `draft` \| `pending_approval` \| `published` \| `superseded` \| `withdrawn` |  | `draft` | See Lifecycle. |
| `publishedAt` | date |  |  | When it was published. |
| `publishedBy` | id of [UserModel](../User/README.md) |  |  | Who published it. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `sections[]`

The parts of the exam, shown in the order of the list. Each section holds its own items, so `sections[0].items` are the places of Part 1. An exam without parts has one section, and its title may stay empty. Its marks are calculated with `sectionMarks`, not typed.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `title` | Amharic + English text |  |  | Such as "Part 1: True or false". Needed to publish when there is more than one section. |
| `instructions` | Amharic + English text |  |  | What to do in this part. |
| `types[]` | list of: question types |  |  | The types of question it accepts. Empty means any type. |
| `items[]` | list of objects, see below |  |  | The places on the paper in this section. |

```js
sections: [
  { title: { en: "Part 1: True or false", am: "ክፍል 1፦ እውነት ወይም ሐሰት" },
    instructions: { en: "Say if each sentence is true or false.", am: "እያንዳንዱ ዓረፍተ ነገር እውነት ወይም ሐሰት መሆኑን ይመልሱ።" },
    types: ["true_false"],
    items: [ { sequence: 1, kind: "pool", pool: { bankId: math201Bank, difficulty: "easy", drawCount: 4 }, marks: 1 } ] },
  { title: { en: "Part 2: Essay", am: "ክፍል 2፦ ድርሰት" },
    items: [ { sequence: 1, kind: "question", questionId: essayQ, marks: 10, gradingMode: "manual" } ] },
]
```

To go through every item of the version, use `versionItems(version)` from [services/Assessment/versionItems.js](../../services/Assessment/versionItems.js). To load the questions, populate `sections.items.questionId`.

### `sections[].items[]`

The places on the paper. Each has an `_id`, called the **slot id**, that attempts and answers store. It is unique in the whole version, so a slot id alone finds the item and its section.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `sequence` | number |  |  | Order, inside its section. |
| `kind` | `question` \| `pool` \| `task` |  |  | `question` = one fixed question, `pool` = random questions from a bank, `task` = written or file work without a bank question. |
| `answerMethod` | `system` \| `paper` |  |  | Only for a `hybrid` assessment: where the student answers this item. Copied from the question's `answerMethod`; the teacher may change it. |
| `questionId` | id of [QuestionModel](../Question/README.md) | sometimes |  | Exact question version, for `question`. Required when `kind` is `question`. |
| `pool` | object, see below |  |  | One row of the allocation, for `pool`: which questions, and how many. |
| `taskPrompt` | Amharic + English text |  |  | What to do, for `task`. |
| `taskResponseShape` | `text` \| `files` \| `text_and_files` |  |  | What to hand in, for `task`. |
| `marks` | number |  |  | Marks. For a pool, marks for **each** drawn question. |
| `gradingMode` | `automatic` \| `manual` |  |  | Marked by the system or a person. Copied from the question. Publishing refuses a value that does not fit it. Empty for a pool, where each question uses its own. |
| `required` | `yes` \| `no` |  | `yes` | Whether it must be answered. |

### `sections[].items[].pool`

One row of the allocation, such as "5 easy questions, 2 marks each". Each student gets `drawCount` random questions from it.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `bankId` | id of [QuestionBankModel](../QuestionBank/README.md) |  |  | The bank. |
| `tags[]` | list of: text (lowercased) |  |  | Only questions with all of these keywords. |
| `difficulty` | `very_easy` \| `easy` \| `medium` \| `hard` \| `very_hard` |  |  | Only this difficulty. Needed to publish. |
| `types[]` | list of: question types |  |  | Only these types of question. Empty means any type its section accepts. |
| `drawCount` | whole number, 1 or more |  |  | How many questions each student gets. |
| `source` | `bank` \| `picked` |  | `bank` | `bank` = publishing finds the questions with the filters above. `picked` = the teacher chose `questionIds` by hand. |
| `questionIds[]` | list of: id of [QuestionModel](../Question/README.md) |  |  | The exact questions to draw from. Fixed when published. |

### `timing`

When it can be taken, and for how long.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `availableFrom` | date |  |  | Students can start from this time. |
| `availableUntil` | date |  |  | Nobody can start or work after this time. |
| `dueAt` | date |  |  | Deadline. After it, work is late. |
| `timeLimitMinutes` | number |  |  | Minutes for one attempt. Empty means no limit. |
| `autoSubmitOnExpiry` | `yes` \| `no` |  | `yes` | Whether the system hands in the work when time is up. |

### `lateSubmission`

Rules for late work.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `allowed` | `yes` \| `no` |  | `no` | Whether late work is accepted. |
| `acceptUntil` | date |  |  | Last moment for late work. |
| `penaltyPercentPerDay` | number |  | `0` | Percentage taken off for each day. |
| `maxPenaltyPercent` | number |  | `100` | Most that can be taken off. |

### `attempts`

How often it may be taken.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `maximumAttempts` | number |  | `1` | Number of attempts. |
| `selection` | `best` \| `latest` \| `first` \| `average` |  | `best` | Which attempt counts. |
| `cooldownMinutes` | number |  | `0` | Waiting time between attempts. |

### `submission`

Limits on handed-in work, for `task` items.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `allowedMimeTypes[]` | list of: text |  |  | File types accepted. |
| `maxFiles` | number |  |  | Most files. |
| `maxFileSizeBytes` | number |  |  | Largest file, in bytes. |
| `maxWords` | number |  |  | Longest text. |

### `visibility`

What students see, and when.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `marks` | `after_submission` \| `after_grading` \| `at_date` \| `never` |  | `after_grading` | When marks are shown. |
| `marksReleaseAt` | date |  |  | The time, when `marks` is `at_date`. |
| `feedback` | `after_submission` \| `after_grading` \| `at_date` \| `never` |  | `after_grading` | When comments are shown. |
| `feedbackReleaseAt` | date |  |  | The time, when `feedback` is `at_date`. |
| `correctAnswers` | `after_submission` \| `after_grading` \| `at_date` \| `never` |  | `never` | When correct answers are shown. Default is `never`. |
| `correctAnswersReleaseAt` | date |  |  | The time, when `correctAnswers` is `at_date`. |

### `audience`

Who takes it.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `classGroupIds[]` | list of: id of [StudentClassGroupModel](../StudentClassGroup/README.md) |  |  | Only these classes. Empty means every enrolled student. |

## Lifecycle

`draft` → `pending_approval` (if required) → `published` → `superseded` by a newer version, or `withdrawn`. After publishing nothing changes; a correction is a new version. Students who already started stay on theirs.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `assessmentId`, `version` | **Unique** | A version number is used once per assessment. |
| `tenantId`, `assessmentId`, `status` | Lookup | The published version of an assessment. |
| `tenantId`, `timing.availableFrom`, `status` | Lookup | Assessments about to open. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `assessmentId` | [AssessmentModel](../Assessment/README.md) |
| `previousVersionId` | [AssessmentVersionModel](../AssessmentVersion/README.md) |
| `sections[].items[].questionId` | [QuestionModel](../Question/README.md) |
| `sections[].items[].pool.bankId` | [QuestionBankModel](../QuestionBank/README.md) |
| `sections[].items[].pool.questionIds[]` | [QuestionModel](../Question/README.md) |
| `audience.classGroupIds[]` | [StudentClassGroupModel](../StudentClassGroup/README.md) |
| `workflowDefinitionId` | [WorkflowDefinitionModel](../WorkflowDefinition/README.md) |
| `workflowInstanceId` | [WorkflowInstanceModel](../WorkflowInstance/README.md) |
| `publishedBy` | [UserModel](../User/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [AssessmentModel](../Assessment/README.md) | `currentVersionId` |
| [AssessmentVersionModel](../AssessmentVersion/README.md) | `previousVersionId` |
| [StudentAssessmentAssignmentModel](../StudentAssessmentAssignment/README.md) | `assessmentVersionId` |
| [AssessmentAttemptModel](../AssessmentAttempt/README.md) | `assessmentVersionId` |
| [AssessmentResultModel](../AssessmentResult/README.md) | `assessmentVersionId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- There is at least one section, every section has at least one question, and each question has a type its section accepts. With more than one section, every section has a title. `allocationErrors` checks this.
- Before publishing, call `fixPools`, then `allocationErrors`, from [services/Assessment/examBuilder.js](../../services/Assessment/examBuilder.js). They fill `questionIds` and refuse a wrong total, too few questions, or a question used twice. `allocationWarnings` tells the teacher about small pools.
- All students get the same allocation. For two classes with different allocations, create two assessments.
- Before publishing, run `paperPublishErrors` from [services/Assessment/paperAssessment.js](../../services/Assessment/paperAssessment.js). For items on paper it refuses random questions and automatic marking. Both `paper` and `hybrid` refuse late submission and more than one attempt. A full `paper` assessment also refuses mixing. A `hybrid` one needs both kinds of item and cannot show correct answers `after_submission`, and an `online` one refuses an item set to `paper`.
- When a question is added to a `hybrid` assessment, copy its `answerMethod` to the item. If it is `paper`, set the item to manual marking.
- In a `hybrid` assessment, `shuffleItems` mixes only the online items, because the paper is already printed.
- Students must not open or start a `paper` assessment online.
- `availableFrom` ≤ `dueAt` ≤ `availableUntil`.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 08b question banks and assessments](../designs/BATCH_08B_QUESTION_BANKS_AND_ASSESSMENTS.md)
- [Plan for paper assessments](../designs/PAPER_ASSESSMENTS.md)
- [Plan for exam randomization](../designs/EXAM_RANDOMIZATION.md)
