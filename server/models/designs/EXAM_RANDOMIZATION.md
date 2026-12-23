# Exam randomization: plan

Dec 23, 2026 · Phase 1 is built, phases 2 to 5 are not

The server builds each student's exam once, when the student starts, and saves it in the attempt. A reload, a new device or a lost connection then shows the same exam. The browser never mixes anything.

## The two methods

| | Same questions, mixed | Pool by difficulty |
| --- | --- | --- |
| The teacher prepares | 10 questions | For example 30 questions, each with a difficulty |
| Each student gets | The same 10, in a different order | 10 of the 30, by the allocation |
| Marks | Set for each question, starting from its `defaultMarks` | Set for each difficulty. `defaultMarks` is not used |

Difficulty has five levels: very easy, easy, medium, hard and very hard.

### The allocation

One `pool` item is one row. This example is out of 30:

| Difficulty | Questions available | Each student gets | Marks each | Marks |
| --- | --- | --- | --- | --- |
| Very easy | 4 | 1 | 1 | 1 |
| Easy | 12 | 5 | 2 | 10 |
| Hard | 10 | 3 | 4 | 12 |
| Very hard | 4 | 1 | 7 | 7 |
| **Total** | **30** | **10** | | **30** |

- Publishing is refused until the marks equal the total the teacher typed.
- Every student gets the same allocation. If two classes need different ones, create one assessment for each class.
- All questions in one row have the same marks, so a row should hold similar work. `types` limits a row to some question types.
- A row can also be limited with `tags`, or to questions the teacher picks by hand (`source: "picked"`).
- One exam can combine both methods, for example a pool and one essay that everyone answers.

### Sections

An exam can have parts, such as "Part 1: True or false", each with its own title, instructions and question types (`sections[]`). The allocation is then set inside each section:

| Section | Accepts | Allocation | Marks |
| --- | --- | --- | --- |
| Part 1: True or false | `true_false` | 4 easy × 1, 2 medium × 1 | 6 |
| Part 2: Choice | `single_choice` | 4 easy × 2, 2 hard × 3 | 14 |
| Part 3: Essay | `essay` | 1 hard × 10 | 10 |
| **Total** | | | **30** |

Grouping the questions by type after drawing them would be simpler, but then one student could get 6 true or false questions and another only 1. With sections, every student gets the same number of questions and marks in each part. Sections are optional.

## Rules, in code now

All of them are in [examBuilder.js](../../services/Assessment/examBuilder.js).

- **The list of a pool is fixed at publishing** (`fixPools`). It uses the newest published version of each question, and leaves out questions that are also fixed items.
- **No repeats.** Publishing refuses a question that is in two rows. Use tags to separate two rows of the same difficulty.
- **Questions stay in their section.** A `description` item inside a section starts a group. It never moves, and questions mix only between it and the next one.
- **Choices are mixed only when the exam and the question both say yes.** The right column of `matching` is always mixed.
- **Ordering questions start wrong.** The starting order has no two lines already in the right place next to each other, where that is possible.
- **Items on paper never move**, and their choices are not mixed.
- **Marking must fit.** Publishing refuses an item whose `gradingMode` does not fit its question, such as an essay marked by the system.
- **Small pools give a warning** below 3 times the number drawn.

## Load

Tested on a real database with 500 students starting at the same moment. Loading the questions again for each student took about 5 seconds in total. Loading them once and keeping them in memory took about 1 second. A published version never changes, so the start controller should keep them in memory.

## Build phases

1. **Models and logic (done).** Five levels, the allocation, building the exam, the publish checks, tests and documents.
2. **Start exam controller.** Save the attempt and send the student's copy without answers.
3. **Teacher screens.** The allocation table with a running total, and two or three sample exams before publishing.
4. **Reports.** The teacher's question number next to the number the student saw.
5. **Later, if needed.** Printed versions A and B for paper exams, and new questions for a student who repeats a practice quiz.

**Before phase 2:** the ids of matching and ordering parts can still give the answer away. See [Hiding the answer](MATCHING_AND_ORDERING_QUESTIONS.md#hiding-the-answer-and-shuffling).
