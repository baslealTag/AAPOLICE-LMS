const { test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const models = require("../models");
const {
  publishErrors,
  markAnswer,
} = require("../services/Assessment/matchingAndOrdering");

const newId = () => new mongoose.Types.ObjectId();
const entries = (labels) => labels.map((label) => ({ _id: newId(), label }));
const pick = (list, numbers) => numbers.map((number) => list[number - 1]._id);
const question = (fields) =>
  new models.QuestionModel({
    tenantId: newId(),
    questionLang: "en",
    stem: "Example",
    ...fields,
  });

const lines = entries([
  "She missed the bus and had to walk.",
  "Hana woke up late on Monday.",
  "By the time she arrived, the exam had started.",
  "She dressed quickly and ran to the stop.",
]);

const ordering = (orders = [[2, 4, 1, 3]], fields = {}) =>
  question({
    type: "ordering",
    lines,
    answerKey: {
      acceptedOrders: orders.map((order) => ({ lineIds: pick(lines, order) })),
    },
    scoring: { partialCredit: "proportional" },
    ...fields,
  });

const orderingChoice = (sequences, correct = [2], fields = {}) => {
  const options = sequences.map((sequence) => ({
    _id: newId(),
    label: sequence.join(", "),
    sequence: pick(lines, sequence),
  }));
  return question({
    type: "ordering_choice",
    lines,
    options,
    answerKey: { correctOptionIds: pick(options, correct) },
    ...fields,
  });
};

const left = entries(["run", "table", "quickly"]);
const answers = entries(["verb", "noun", "adverb", "adjective"]);
const pairs = (list) =>
  list.map(([l, r]) => ({
    leftId: left[l - 1]._id,
    rightId: answers[r - 1]._id,
  }));
const matching = (
  key = [
    [1, 1],
    [2, 2],
    [3, 3],
  ],
  fields = {},
) =>
  question({
    type: "matching",
    matchingLeft: left,
    matchingRight: answers,
    answerKey: { correctPairs: pairs(key) },
    scoring: { partialCredit: "proportional" },
    ...fields,
  });

test("the three types save, and complete questions are ready to publish", async () => {
  for (const item of [
    matching(),
    ordering(),
    orderingChoice([
      [2, 3, 1, 4],
      [2, 4, 1, 3],
    ]),
  ]) {
    await item.validate();
    assert.deepEqual(publishErrors(item), []);
  }
});

test("matching checks both columns and reuse", () => {
  const reused = [
    [1, 1],
    [2, 1],
    [3, 3],
  ];
  assert.equal(publishErrors(matching(reused)).length, 1);
  const allowed = { configuration: { allowOptionReuse: "yes" } };
  assert.deepEqual(publishErrors(matching(reused, allowed)), []);
  assert.match(publishErrors(matching([[1, 1]])).join(), /exactly one answer/);
  assert.match(
    publishErrors(
      matching(undefined, { matchingRight: answers.slice(0, 2) }),
    ).join(),
    /not in the right column/,
  );
  const same = [...answers, { _id: newId(), label: "noun" }];
  assert.match(
    publishErrors(matching(undefined, { matchingRight: same })).join(),
    /answers on the right are the same/,
  );
  assert.match(
    publishErrors(
      matching([[1, 1]], { matchingLeft: left.slice(0, 1) }),
    ).join(),
    /at least 2 items/,
  );
});

test("ordering checks the lines and every right order", () => {
  assert.match(publishErrors(ordering([])).join(), /right order/);
  assert.match(publishErrors(ordering([[2, 4, 1]])).join(), /every line once/);
  assert.match(
    publishErrors(ordering([[2, 4, 1, 1]])).join(),
    /every line once/,
  );
  const two = lines.slice(0, 2);
  assert.match(
    publishErrors(ordering([[2, 1]], { lines: two })).join(),
    /3 to 10 lines/,
  );
  const same = [
    ...lines.slice(0, 3),
    { _id: lines[3]._id, label: lines[0].label },
  ];
  assert.match(
    publishErrors(ordering(undefined, { lines: same })).join(),
    /lines are the same/,
  );
});

test("ordering by choice checks the options", () => {
  const good = [
    [2, 3, 1, 4],
    [2, 4, 1, 3],
  ];
  assert.match(
    publishErrors(orderingChoice(good, [1, 2])).join(),
    /exactly one correct/,
  );
  assert.match(
    publishErrors(orderingChoice([good[1], good[1]])).join(),
    /same order/,
  );
  assert.match(
    publishErrors(orderingChoice([[2, 4], good[1]])).join(),
    /every line once/,
  );
  assert.match(
    publishErrors(orderingChoice([good[1]], [1])).join(),
    /at least 2 options/,
  );
});

test("matching marks each correct pair", () => {
  const mark = (list, fields) =>
    markAnswer(matching(undefined, fields), { matchValues: pairs(list) }, 3);
  const twoRight = [
    [1, 1],
    [2, 2],
    [3, 4],
  ];
  const allRight = [...twoRight.slice(0, 2), [3, 3]];
  assert.equal(mark(allRight), 3);
  assert.equal(mark(twoRight), 2);
  assert.equal(mark([[1, 1]]), 1);
  assert.equal(mark([[1, 2]]), 0);
  assert.equal(mark([]), 0);
  assert.equal(mark(twoRight, { scoring: { partialCredit: "none" } }), 0);
  const penalty = {
    scoring: { partialCredit: "proportional", negativeMarksPerWrong: 0.5 },
  };
  assert.equal(mark(twoRight, penalty), 1.5);
  assert.equal(mark([[1, 1]], penalty), 1); // Empty items lose nothing.
  assert.equal(mark([[1, 2]], penalty), 0); // Never below 0.
});

test("ordering marks correct neighbours", () => {
  const mark = (order, item = ordering()) =>
    markAnswer(item, { orderedLineIds: pick(lines, order) }, 3);
  assert.equal(mark([2, 4, 1, 3]), 3);
  assert.equal(mark([3, 2, 4, 1]), 2);
  assert.equal(mark([3, 1, 4, 2]), 0);
  assert.equal(mark([]), 0);
  assert.equal(mark([2, 4, 1]), 0); // Incomplete.
  assert.equal(markAnswer(ordering(), null, 3), 0);
  const twoOfThree = { orderedLineIds: pick(lines, [3, 2, 4, 1]) };
  assert.equal(markAnswer(ordering(), twoOfThree, 2), 1.33);
  const twoOrders = ordering([
    [2, 4, 1, 3],
    [4, 2, 1, 3],
  ]);
  assert.equal(mark([4, 2, 1, 3], twoOrders), 3);
  const fullOnly = ordering(undefined, { scoring: { partialCredit: "none" } });
  assert.equal(mark([3, 2, 4, 1], fullOnly), 0);
  assert.equal(mark([2, 4, 1, 3], fullOnly), 3);
});

test("ordering by choice is right or wrong", () => {
  const item = orderingChoice(
    [
      [2, 3, 1, 4],
      [2, 4, 1, 3],
    ],
    [2],
  );
  const mark = (numbers) =>
    markAnswer(item, { selectedOptionIds: pick(item.options, numbers) }, 2);
  assert.equal(mark([2]), 2);
  assert.equal(mark([1]), 0);
  assert.equal(mark([]), 0);
  assert.equal(mark([1, 2]), 0);
});

test("a question loaded without its answer key is refused, not marked 0", () => {
  const item = matching(undefined, { answerKey: undefined });
  assert.throws(() => markAnswer(item, { matchValues: [] }, 3), /answerKey/);
  assert.throws(() => publishErrors(item), /answerKey/);
});

test("the attempt and the answer store the new shapes", async () => {
  const attempt = new models.AssessmentAttemptModel({
    tenantId: newId(),
    items: [{ lineOrder: pick(lines, [3, 1, 4, 2]) }],
  });
  await attempt.validate();
  assert.equal(attempt.items[0].lineOrder.length, 4);
  const response = new models.StudentAssessmentResponseModel({
    tenantId: newId(),
    attemptId: newId(),
    slotId: newId(),
    answerMethod: "system",
    matchValues: pairs([[1, 1]]),
    orderedLineIds: pick(lines, [2, 4, 1, 3]),
  });
  await response.validate();
  assert.ok(response.matchValues[0].rightId.equals(answers[0]._id));
  assert.equal(response.orderedLineIds.length, 4);
});

test("half a pair is refused, and the pairs are in the hidden key", async () => {
  const half = matching(undefined, {
    answerKey: { correctPairs: [{ leftId: left[0]._id }] },
  });
  await assert.rejects(half.validate(), /rightId/);
  const { schema } = models.QuestionModel;
  assert.ok(schema.path("answerKey").schema.path("correctPairs"));
  assert.equal(schema.path("answerKey").options.select, false);
  assert.equal(schema.path("correctPairs"), undefined);
});
