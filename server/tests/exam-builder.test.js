const { test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const models = require("../models");
const {
  allocatedMarks,
  allocationErrors,
  allocationWarnings,
  buildAttemptItems,
  attemptSections,
  sectionMarks,
} = require("../services/Assessment/examBuilder");

const tenantId = new mongoose.Types.ObjectId();
const newId = () => new mongoose.Types.ObjectId();
const times = (count, make) => Array.from({ length: count }, (_, i) => make(i));
const question = (fields = {}) =>
  new models.QuestionModel({
    tenantId,
    type: "single_choice",
    questionLang: "en",
    stem: "Example",
    options: times(4, (i) => ({ label: `Option ${i}` })),
    answerKey: {},
    gradingMode: "automatic",
    status: "published",
    ...fields,
  });
const fixed = (loaded, fields = {}) => ({
  kind: "question",
  questionId: loaded._id,
  marks: 3,
  gradingMode: "automatic",
  ...fields,
});
const row = (difficulty, drawCount, marks, loaded, pool = {}) => ({
  kind: "pool",
  marks,
  pool: {
    bankId: newId(),
    difficulty,
    drawCount,
    questionIds: loaded.map(({ _id }) => _id),
    ...pool,
  },
});
const numbered = (items) =>
  items.map((item, sequence) => ({ sequence, ...item }));
// The items go in one section without a title, as in an exam without parts.
const exam = (items, fields = {}) =>
  new models.AssessmentVersionModel({
    tenantId,
    totalMarks: 30,
    sections: [{ items: numbered(items) }],
    ...fields,
  });
const ids = (list) => list.map(String);
const drawnIds = (items) => ids(items.map(({ questionId }) => questionId));

// 30 questions; each student gets 10, worth 30 marks.
const LEVELS = [
  ["very_easy", 4, 1, 1],
  ["easy", 12, 5, 2],
  ["hard", 10, 3, 4],
  ["very_hard", 4, 1, 7],
];
const poolExam = (fields) => {
  const questions = [];
  const items = LEVELS.map(([difficulty, available, draw, marks]) => {
    const level = times(available, () => question({ difficulty }));
    questions.push(...level);
    return row(difficulty, draw, marks, level);
  });
  return { version: exam(items, fields), questions };
};

test("questions and pool rows have five difficulty levels", async () => {
  for (const difficulty of [
    "very_easy",
    "easy",
    "medium",
    "hard",
    "very_hard",
  ]) {
    await question({ difficulty }).validate();
    await exam([row(difficulty, 1, 1, [])]).validate();
  }
  await assert.rejects(
    question({ difficulty: "extreme" }).validate(),
    /difficulty/,
  );
  await assert.rejects(
    exam([row("easy", 1.5, 1, [])]).validate(),
    /drawCount must be a whole number/,
  );
});

test("a pool exam gives each student the allocation of the teacher", async () => {
  const { version, questions } = poolExam({ shuffleItems: "yes" });
  await version.validate();
  assert.equal(allocatedMarks(version), 30);
  assert.deepEqual(allocationErrors(version, questions), []);

  const level = new Map(questions.map((q) => [String(q._id), q.difficulty]));
  const seen = new Set();
  for (const items of times(200, () => buildAttemptItems(version, questions))) {
    assert.equal(items.length, 10);
    assert.equal(new Set(drawnIds(items)).size, 10);
    assert.equal(
      items.reduce((sum, { marks }) => sum + marks, 0),
      30,
    );
    for (const [difficulty, , draw] of LEVELS) {
      const count = drawnIds(items).filter(
        (id) => level.get(id) === difficulty,
      );
      assert.equal(count.length, draw);
    }
    assert.ok(items.every(({ gradingMode }) => gradingMode === "automatic"));
    assert.deepEqual(
      items.map(({ sequence }) => sequence),
      times(10, (i) => i + 1),
    );
    drawnIds(items).forEach((id) => seen.add(id));
  }
  assert.equal(seen.size, 30); // Every question is used by someone.
});

test("without a pool, everyone gets the same questions in another order", () => {
  const questions = times(10, () => question());
  const items = questions.map((loaded) => fixed(loaded));
  const mixed = exam(items, { shuffleItems: "yes" });
  assert.deepEqual(allocationErrors(mixed, questions), []);
  const orders = times(50, () => drawnIds(buildAttemptItems(mixed, questions)));
  const expected = ids(questions.map(({ _id }) => _id));
  orders.forEach((order) =>
    assert.deepEqual([...order].sort(), [...expected].sort()),
  );
  assert.ok(new Set(orders.map(String)).size > 40);

  const inOrder = buildAttemptItems(exam(items), questions);
  assert.deepEqual(drawnIds(inOrder), expected);
});

test("options are mixed only when the exam and the question allow it", () => {
  const open = question();
  const closed = question({ configuration: { shuffleOptions: "no" } });
  assert.equal(open.configuration.shuffleOptions, "yes");
  const orders = (shuffleOptions, loaded) => {
    const version = exam([fixed(loaded)], { shuffleOptions });
    return new Set(
      times(60, () =>
        String(buildAttemptItems(version, [loaded])[0].optionOrder),
      ),
    ).size;
  };
  assert.ok(orders("yes", open) > 5);
  assert.equal(orders("yes", closed), 1);
  assert.equal(orders("no", open), 1);
});

test("a matching question is always mixed, an ordering one starts wrong", () => {
  const column = times(4, (i) => ({ label: `Answer ${i}` }));
  const matching = question({
    type: "matching",
    options: [],
    matchingRight: column,
  });
  const lines = times(4, (i) => ({ _id: newId(), label: `Line ${i}` }));
  const right = lines.map(({ _id }) => _id);
  const ordering = question({
    type: "ordering",
    options: [],
    lines,
    answerKey: { acceptedOrders: [{ lineIds: right }] },
  });
  const version = exam([fixed(matching), fixed(ordering)]);
  const built = times(60, () =>
    buildAttemptItems(version, [matching, ordering]),
  );
  assert.ok(new Set(built.map(([m]) => String(m.optionOrder))).size > 5);
  for (const [, { lineOrder }] of built) {
    assert.deepEqual(ids(lineOrder).sort(), ids(right).sort());
    right.slice(1).forEach((id, i) => {
      const place = ids(lineOrder).indexOf(String(right[i]));
      assert.notEqual(ids(lineOrder)[place + 1], String(id));
    });
  }
});

test("sections keep their questions and paper items keep their place", () => {
  const reading = question({ type: "description" });
  const first = times(3, () => question());
  const second = times(3, () => question());
  const essay = question({ type: "essay", gradingMode: "manual" });
  const online = (loaded) => fixed(loaded, { answerMethod: "system" });
  const version = exam(
    [
      ...first.map(online),
      online(reading),
      online(second[0]),
      fixed(essay, { answerMethod: "paper", gradingMode: "manual" }),
      online(second[1]),
      online(second[2]),
    ],
    { deliveryMode: "hybrid", shuffleItems: "yes" },
  );
  const all = [...first, reading, ...second, essay];
  const group = (list) => ids(list.map(({ _id }) => _id)).sort();
  for (const items of times(50, () => buildAttemptItems(version, all))) {
    const got = drawnIds(items);
    assert.deepEqual(got.slice(0, 3).sort(), group(first));
    assert.equal(got[3], String(reading._id));
    assert.equal(got[5], String(essay._id));
    assert.deepEqual([got[4], got[6], got[7]].sort(), group(second));
  }
});

test("publishing refuses an allocation that cannot work", () => {
  const easy = times(6, () => question({ difficulty: "easy" }));
  const hard = question({ difficulty: "hard" });
  const draft = question({ difficulty: "easy", status: "draft" });
  const essay = question({ difficulty: "easy", type: "essay" });
  const wrongMode = question({ difficulty: "easy", gradingMode: "manual" });
  const blank = question({ type: "fill_blank", gradingMode: "manual" });
  const all = [...easy, hard, draft, essay, wrongMode, blank];
  const good = row("easy", 2, 15, easy);
  const cases = [
    [[good], {}, null],
    [[], {}, /at least one question/],
    [[good], { totalMarks: 40 }, /add up to 30, not 40/],
    [[good], { totalMarks: undefined }, /Set the total/],
    [[row("easy", 2, 0, easy)], {}, /more than 0 marks/],
    [[row(undefined, 2, 15, easy)], {}, /Choose a difficulty/],
    [[row("easy", undefined, 15, easy)], {}, /how many questions/],
    [[row("easy", 7, 15, easy)], {}, /gets 7, but only 6/],
    [[row("easy", 2, 15, easy, { bankId: undefined })], {}, /question bank/],
    [[row("easy", 2, 15, [...easy, hard])], {}, /another difficulty/],
    [[row("easy", 2, 15, [...easy, draft])], {}, /not published/],
    [
      [row("easy", 2, 15, [...easy, essay], { types: ["single_choice"] })],
      {},
      /type that is not allowed/,
    ],
    [[row("easy", 2, 15, [...easy, wrongMode])], {}, /does not fit/],
    [
      [fixed(easy[0], { marks: 30, gradingMode: undefined })],
      {},
      /does not fit/,
    ],
    [
      [fixed(easy[0], { marks: 30, gradingMode: "manual" })],
      {},
      /does not fit/,
    ],
    [[fixed(blank, { marks: 30 })], {}, /does not fit/],
    [[fixed(blank, { marks: 30, gradingMode: "manual" })], {}, null],
    [[{ kind: "task", marks: 30, gradingMode: "automatic" }], {}, /every task/],
    [[row("easy", 1, 15, easy), row("easy", 1, 15, easy)], {}, /used twice/],
    [[row("easy", 1, 15, easy), fixed(easy[0], { marks: 15 })], {}, /twice/],
  ];
  for (const [items, fields, message] of cases) {
    const errors = allocationErrors(exam(items, fields), all);
    if (!message) assert.deepEqual(errors, []);
    else assert.match(errors.join("\n"), message);
  }
});

test("marks with decimals add up exactly", () => {
  const questions = times(3, () => question());
  const version = exam(
    questions.map((loaded) => fixed(loaded, { marks: 0.1 })),
    { totalMarks: 0.3 },
  );
  assert.deepEqual(allocationErrors(version, questions), []);
});

test("the teacher is warned about a small pool", () => {
  const easy = times(6, () => question({ difficulty: "easy" }));
  assert.match(
    allocationWarnings(exam([row("easy", 3, 10, easy)]))[0],
    /Easy: only 6 questions for 3/,
  );
  assert.deepEqual(allocationWarnings(exam([row("easy", 2, 15, easy)])), []);
});

test("questions and pools have the same difficulty levels", () => {
  const items = models.AssessmentVersionModel.schema
    .path("sections")
    .schema.path("items").schema;
  assert.deepEqual(
    items.path("pool.difficulty").enumValues,
    models.QuestionModel.schema.path("difficulty").enumValues,
  );
});

// Part 1: 3 of 9 true or false, Part 2: 2 of 6 choice and an essay.
const sectionExam = (fields) => {
  const easy = (type) => question({ type, difficulty: "easy" });
  const trueFalse = times(9, () => easy("true_false"));
  const choice = times(6, () => easy("single_choice"));
  const essay = question({ type: "essay", gradingMode: "manual" });
  const part1 = {
    _id: newId(),
    title: { en: "Part 1" },
    types: ["true_false"],
    items: numbered([row("easy", 3, 2, trueFalse)]),
  };
  const part2 = {
    _id: newId(),
    title: { en: "Part 2" },
    instructions: { en: "Choose the best answer." },
    types: ["single_choice", "essay"],
    items: numbered([
      row("easy", 2, 5, choice),
      fixed(essay, { marks: 14, gradingMode: "manual" }),
    ]),
  };
  const questions = [...trueFalse, ...choice, essay];
  const version = exam([], {
    sections: [part1, part2],
    shuffleItems: "yes",
    ...fields,
  });
  return { version, questions, part1, part2, essay };
};

test("each section keeps its own questions, order and marks", async () => {
  const { version, questions, part1, part2 } = sectionExam();
  await version.validate();
  assert.deepEqual(allocationErrors(version, questions), []);
  assert.equal(sectionMarks(version, part1._id), 6);
  assert.equal(sectionMarks(version, part2._id), 24);

  const type = new Map(questions.map((q) => [String(q._id), q.type]));
  const essayPlaces = new Set();
  for (const items of times(100, () => buildAttemptItems(version, questions))) {
    const types = drawnIds(items).map((id) => type.get(id));
    assert.deepEqual(
      types.slice(0, 3),
      times(3, () => "true_false"),
    );
    assert.deepEqual([...types.slice(3)].sort(), [
      "essay",
      "single_choice",
      "single_choice",
    ]);
    essayPlaces.add(types.indexOf("essay"));
    const shown = attemptSections(version, [...items].reverse());
    assert.deepEqual(
      shown.map(({ title, marks }) => [title.en, marks]),
      [
        ["Part 1", 6],
        ["Part 2", 24],
      ],
    );
    assert.equal(shown[1].instructions.en, "Choose the best answer.");
    assert.deepEqual(
      shown.flatMap((section) => section.items),
      items,
    );
  }
  assert.equal(essayPlaces.size, 3); // Mixed inside its section.
});

test("an exam without parts is shown as one section", () => {
  const { version, questions } = poolExam();
  const items = buildAttemptItems(version, questions);
  const shown = attemptSections(version, items);
  assert.equal(shown.length, 1);
  assert.equal(shown[0].title?.en, undefined);
  assert.equal(shown[0].marks, 30);
  assert.deepEqual(shown[0].items, items);
});

test("publishing refuses sections that cannot work", () => {
  const { questions, part1, part2 } = sectionExam();
  const errorsOf = (sections) =>
    allocationErrors(exam([], { sections }), questions).join();
  const both = [part1, part2];
  // Moves item `index` of Part 2 into Part 1.
  const moved = (index) => [
    { ...part1, items: [...part1.items, part2.items[index]] },
    { ...part2, items: part2.items.filter((_, i) => i !== index) },
  ];

  assert.equal(errorsOf(both), "");
  assert.match(errorsOf([]), /at least one section/);
  assert.match(errorsOf(moved(1)), /Part 1: a question has/);
  assert.match(errorsOf(moved(0)), /Part 1, easy: a question/);
  const empty = { _id: newId(), title: { en: "Part 3" } };
  assert.match(errorsOf([...both, empty]), /Part 3: add at least one/);
  const untitled = { ...part1, title: undefined };
  assert.match(errorsOf([untitled, part2]), /section a title/);
});
