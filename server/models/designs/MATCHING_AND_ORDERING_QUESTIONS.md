# Matching and ordering questions: plan

Dec 22, 2026 · Phase 1 is built, phases 2 to 5 are not

Add three question types to the LMS: matching, ordering by arranging the lines, and ordering by choosing a sequence such as 2, 3, 1, 4. All three are marked automatically.

## Where the LMS stands today

Phase 1 is done: the models have the three types and their fields, and `services/Assessment/matchingAndOrdering.js` has the publish checks and the marking, with tests. Controllers call them through `services/Assessment/questionMarking.js`, which covers every question type. Before it, `QuestionModel` accepted neither matching nor ordering.

- **The exam feature is models only.** The models for questions, exams, attempts, answers and marks exist. There are no exam controllers, routes or student screens in this folder yet.
- **Multi-line text already works.** `stem` keeps its line breaks, so a teacher could type numbered lines today and use a normal single choice question. Nothing would check that the sequences are valid.
- **No existing exams need converting.** Every change below adds new fields, and existing questions keep working unchanged.

## The three question types

| Type | What the student sees | What the student does |
| --- | --- | --- |
| `matching` | Two columns: items on the left, answers on the right | Picks one answer for each left item |
| `ordering` | Lines or paragraphs in mixed order | Moves them into the right order |
| `ordering_choice` | Numbered lines, then options such as A: 2, 3, 1, 4 | Picks one option |

**Example for the English department**

1. She missed the bus and had to walk.
2. Hana woke up late on Monday.
3. By the time she arrived, the exam had started.
4. She dressed quickly and ran to the stop.

The right order is 2, 4, 1, 3. As `ordering_choice`, the options could be A: 2, 3, 1, 4 and B: 2, 4, 1, 3. As `ordering`, the student moves the four lines.

A sequence always lists the lines from first to last. So 2, 4, 1, 3 means that line 2 comes first. The screen should say this, because some students read it as “line 1 goes to place 2”.

Matching allows extra answers that fit no left item, so the last pair cannot be found by elimination. By default each answer is used once. The teacher can allow reuse, for example when sorting words into noun or verb.

## Data model changes

Four existing files changed, and no new model was needed. On Dec 23, 2026, the matching fields got clearer names: `prompts` became `matchingLeft`, `answerKey.matches` became `answerKey.correctPairs`, and the right column moved from `options` to its own list, `matchingRight`. Every new list defaults to empty.

| File | Change |
| --- | --- |
| `utils/questionTypes.js` | Add the three types, all `automatic`. `matching` and `ordering` support partial credit. New response shapes: `matches` and `line_order`. `ordering_choice` uses the existing `option_ids`. |
| `QuestionModel` content | Add `lines[]` for ordering, and `matchingLeft[]` and `matchingRight[]` for the two columns of matching. Each entry has an `_id`, a `label` (plain text in the question’s `questionLang`) and optional `filePath`. |
| `QuestionModel` options | Add `options[].sequence`, a list of line ids, for `ordering_choice`. The server writes the label “2, 3, 1, 4” from it. |
| `QuestionModel` settings | Add `configuration.allowOptionReuse`, yes or no, default no. |
| `QuestionModel` answer key | Add `answerKey.correctPairs[]` (`leftId`, `rightId`) and `answerKey.acceptedOrders[]` (each a full list of `lineIds`). The key stays hidden from normal queries. |
| `AssessmentAttemptModel` | Add `items[].lineOrder[]`, the starting order this student saw. The existing `optionOrder[]` holds the order of `matchingRight`. |
| `StudentAssessmentResponseModel` | Add `matchValues[]` (`leftId`, `rightId`) and `orderedLineIds[]`. |

`acceptedOrders` is a list because some paragraphs have more than one sensible order.

**Checks before a question can be published**

- **Matching:** at least 2 items on the left, and exactly one answer for each. Without reuse, no answer is used twice. Two answers with the same text are refused.
- **Ordering:** 3 to 10 lines, with no two the same. Each accepted order contains every line once. With only 2 lines, the mixed order would give the answer away.
- **Ordering by choice:** the same line rules, at least 2 options, every option a full sequence, no two options the same, and exactly one correct.

## Hiding the answer and shuffling

Hiding `answerKey` is not enough for these types, because the ids can reveal the answer. MongoDB ids count upward in the order they are created. I tested `QuestionModel` with four options and got ids ending `1def`, `1df0`, `1df1`, `1df2`. If a teacher types the lines in the right order, a student could sort the ids in the browser and recover it.

**The fix:** when one of these questions is published, the server mixes the parts that could reveal the answer, gives them new ids in the mixed order, and updates the key to match. It mixes the `lines` of `ordering` and the `matchingRight` of `matching` and the `options` of `ordering_choice`. The options of `ordering_choice` need this because the teacher enters the right sequence first: without mixing, the right answer would always be A when shuffling is off. The left column of `matching` and the numbered lines of `ordering_choice` keep the teacher’s order. The server also builds the student’s copy from a fixed list of allowed fields.

| Type | What is shuffled for each student | What never moves |
| --- | --- | --- |
| `ordering` | The lines, always. The starting order has no correct neighbours, so moving a line and putting it back earns nothing. If several accepted orders make this impossible, use the order with the fewest. | Nothing |
| `matching` | The right column, always | The left column |
| `ordering_choice` | The options, if shuffling is on | The numbered lines, because the options refer to their numbers |

The shuffle happens once, when the attempt starts, and is saved. A reload shows the same paper.

There are two shuffle settings, on the question and on the exam. Choices are mixed only when both say yes, so a question with "All of the above" can refuse. See [the randomization plan](EXAM_RANDOMIZATION.md).

## Marking and partial credit

The system marks all three types, and the teacher chooses full marks only or partial credit. `scoring.partialCredit` in the model defaults to `none`, so the server must set `proportional` when a new `matching` or `ordering` question is created.

| Type | Partial credit | Unanswered |
| --- | --- | --- |
| `matching` | Marks × correct pairs ÷ number of left items | Each empty item earns 0, with no penalty |
| `ordering` | Marks × correct neighbours ÷ (lines − 1) | 0 if the student never moved a line |
| `ordering_choice` | None: right or wrong | 0 |

For ordering, count neighbours, not exact places. Suppose the right order is 2, 4, 1, 3 and a student answers 3, 2, 4, 1. No line is in its exact place, yet the student correctly put 2 before 4 and 4 before 1. Neighbours give 2 out of 3; exact places give 0. Pearson’s PTE Academic English test also gives one point for each correct neighbouring pair ([score guide](https://www.pearson.com.cn/file/PTE%20Academic%20-%20Score%20Guide%20%20%E8%8B%B1%E6%96%87.pdf)).

- With several accepted orders, the student gets the best score among them.
- `negativeMarksPerWrong` applies to wrong matches and wrong choices, but not to `ordering`. A question never scores below 0.
- Marks are rounded to 2 decimals, once for each question.
- Each score records which marking rule and version produced it, using the existing `graderAdapter` field.

## Screens, saving and results

**Teacher**

- **Ordering:** type or paste the lines in the right order, one box per line or paragraph. A paste can be split at line breaks or at blank lines, so a paragraph can hold several lines.
- **Ordering by choice:** enter the numbered lines as students will see them, set the right order, then add the wrong sequences. The screen can suggest wrong ones.
- **Matching:** fill in rows of left item and answer, then add extra answers below.
- **Preview** shows the student’s view, already mixed.

**Student**

- **Ordering:** each line has Up and Down buttons, and dragging is an extra. The buttons make it work on phones, with a keyboard and with a screen reader.
- **Until a line is moved:** the question shows “Not answered”, and a note says the starting order is never the right one.
- **Matching:** each left item has a picker listing the answers. This avoids drawing lines between columns, which is hard on a phone.
- **Line breaks** are kept wherever question text is shown.

**Saving:** each change sends the whole answer for that question, using the existing `saveSequence`, so a late save cannot overwrite a newer one. The server refuses ids that are not in the question, repeated lines, incomplete orders, and one answer used twice when reuse is off. A half-finished matching answer can be saved.

**Results:** the student sees their own order or pairs. The right ones appear next to them only when the exam’s `correctAnswers` setting releases them. Teachers also see which pairs were missed most often.

**Import:** the LMS has no question import yet. When one is built, use one row per line or pair, with a shared question code.

## Build phases

Phase 1 is done. Phases 2 to 4 need the general exam controllers and screens, which do not exist yet, so build these types together with them.

1. **Models and marking rules (done).** The model changes, the publish checks, the marking functions with tests, and the README and design documents. Done when each type passes tests for right, partly right, wrong and empty answers.
2. **Teacher side.** Create, edit, preview and publish, including the mixing and new ids. Done when a published question’s ids reveal nothing about its answer.
3. **Taking the exam.** Starting an attempt, the student’s copy, saving, submitting and automatic marking. Done when a reload keeps the same paper and no key reaches the browser.
4. **Student and teacher screens.** The three question views, results and review, tested on a phone and with the keyboard only.
5. **Later.** Import, and statistics on missed pairs.

**Fixed Dec 23, 2026:** the response model allowed only one answer per place on the paper, so an exam place that draws several random questions would have lost every answer after the first. The unique index now includes `questionId`.

## Decisions

| Question | Recommendation | Why |
| --- | --- | --- |
| Build both ways of answering an ordering question? | Yes, as two types | They are answered and marked differently. The choice version is simpler for students, and arranging is harder to guess. |
| Partial credit for ordering? | On by default, by correct neighbours | One misplaced paragraph should not cost every mark. |
| Partial credit for matching? | On by default, by correct pairs | Each pair is a small question of its own. |
| Extra answers in matching? | Allowed, not required | They stop students finding the last pair by elimination. |
| More than one right order? | Allowed | The teacher can add a second order when both make sense. |
| Where will the student and teacher screens live? | Open | This folder has only the server. |
