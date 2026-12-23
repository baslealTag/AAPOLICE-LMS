const { test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const models = require("../models");
const { QUESTION_TYPES } = require("../utils/questionTypes");
const {
  publishErrors,
  markAnswer,
  fileErrors,
} = require("../services/Assessment/questionMarking");

const newId = () => new mongoose.Types.ObjectId();
const entries = (labels) => labels.map((label) => ({ _id: newId(), label }));
const pick = (list, numbers) => numbers.map((number) => list[number - 1]._id);
const options = entries(["10", "20", "30", "40"]);
const blanks = entries(["first", "second"]);
const question = (type, fields = {}) =>
  new models.QuestionModel({
    tenantId: newId(),
    questionLang: "en",
    stem: "Example",
    type,
    ...fields,
  });
const choice = (type, correct, fields) =>
  question(type, {
    options,
    answerKey: { correctOptionIds: pick(options, correct) },
    ...fields,
  });
const numerical = (numericalAnswer, fields) =>
  question("numerical", { answerKey: { numericalAnswer }, ...fields });
const gaps = (type, answers, fields = {}) =>
  question(type, {
    gradingMode: "automatic",
    blanks: blanks.slice(0, answers.length),
    answerKey: {
      blankAnswers: answers.map((answer, i) => ({
        blankId: blanks[i]._id,
        ...answer,
      })),
    },
    ...fields,
  });
const written = (...values) => ({
  blankValues: values.map((value, i) => ({ blankId: blanks[i]._id, value })),
});
const proportional = { scoring: { partialCredit: "proportional" } };
const pdf = { configuration: { allowedMimeTypes: ["application/pdf"] } };
const responseFields = {
  option_ids: ["selectedOptionIds"],
  boolean: ["booleanValue"],
  blanks: ["blankValues"],
  number: ["numericValue"],
  matches: ["matchValues"],
  line_order: ["orderedLineIds"],
  text: ["textValue"],
  files: ["filePaths"],
  text_and_files: ["textValue", "filePaths"],
  none: [],
};

test("every type says where its answers are and who marks them", () => {
  const key = models.QuestionModel.schema.path("answerKey").schema;
  const response = models.StudentAssessmentResponseModel.schema;
  for (const [type, rules] of Object.entries(QUESTION_TYPES)) {
    assert.ok(rules.name.en && rules.name.am, type);
    for (const field of responseFields[rules.responseShape]) {
      assert.ok(response.path(field), `${type} ${field}`);
    }
    if (rules.answerKey) assert.ok(key.path(rules.answerKey), type);
    const automatic = rules.gradingModes.includes("automatic");
    assert.equal(Boolean(rules.answerKey), automatic, type);
    assert.equal(Boolean(rules.comparison), automatic, type);
  }
});

test("the type fills in who marks, unless both are possible", () => {
  assert.equal(question("numerical").gradingMode, "automatic");
  assert.equal(question("essay").gradingMode, "manual");
  assert.equal(question("fill_blank").gradingMode, undefined);
  assert.equal(question("description").gradingMode, undefined);
  assert.match(
    publishErrors(question("fill_blank", { blanks })).join(),
    /who marks/,
  );
  assert.match(
    publishErrors(question("essay", { gradingMode: "automatic" })).join(),
    /cannot be marked that way/,
  );
});

test("complete questions of every kind are ready to publish", async () => {
  const ready = [
    choice("single_choice", [2]),
    choice("multiple_choice", [1, 2]),
    choice("multiple_choice", [1, 2], {
      configuration: { minSelections: null, maxSelections: null },
    }),
    question("true_false", { answerKey: { correctBoolean: false } }),
    gaps("fill_blank", [{ acceptedValues: ["a"] }]),
    gaps("fill_blank", [{ acceptedValues: ["a"] }, { acceptedValues: ["b"] }]),
    question("fill_blank", { blanks, gradingMode: "manual" }),
    numerical({ value: 0 }),
    ...["short_answer", "essay", "workout", "description"].map((type) =>
      question(type),
    ),
    question("file_submission", pdf),
  ];
  for (const item of ready) {
    await item.validate();
    assert.deepEqual(publishErrors(item), [], item.type);
  }
});

test("incomplete questions are refused", () => {
  const cases = [
    [choice("single_choice", [1, 2]), /exactly one/],
    [choice("single_choice", []), /exactly one/],
    [choice("multiple_choice", []), /at least one correct/],
    [
      choice("single_choice", [1], { options: options.slice(0, 1) }),
      /at least 2/,
    ],
    [choice("single_choice", [4], { options: options.slice(0, 2) }), /not in/],
    [
      choice("multiple_choice", [1, 2], {
        configuration: { maxSelections: 1 },
      }),
      /do not let/,
    ],
    [
      choice("multiple_choice", [1], { configuration: { maxSelections: 9 } }),
      /not possible/,
    ],
    [question("true_false", { answerKey: {} }), /true or false/],
    [numerical(undefined), /expected number/],
    [gaps("fill_blank", [{ acceptedValues: [] }]), /accepted answer/],
    [question("fill_blank", { gradingMode: "manual" }), /at least one blank/],
    [
      gaps("fill_blank", [{ acceptedValues: ["ten"], numericTolerance: 1 }]),
      /needs numbers/,
    ],
    [question("file_submission"), /file types/],
  ];
  for (const [item, message] of cases) {
    assert.match(publishErrors(item).join(), message, item.type);
  }
});

test("choices are marked", () => {
  const mark = (item, numbers) =>
    markAnswer(item, { selectedOptionIds: pick(options, numbers) }, 4);
  const penalty = { scoring: { negativeMarksPerWrong: 1 } };
  assert.equal(mark(choice("single_choice", [2]), [2]), 4);
  assert.equal(mark(choice("single_choice", [2]), [3]), 0);
  assert.equal(mark(choice("single_choice", [2]), [2, 3]), 0);
  assert.equal(mark(choice("single_choice", [2], penalty), []), 0);

  const all = choice("multiple_choice", [1, 2]);
  assert.equal(mark(all, [2, 1]), 4);
  assert.equal(mark(all, [1]), 0);
  assert.equal(mark(all, [1, 2, 3]), 0);
  const part = choice("multiple_choice", [1, 2], proportional);
  assert.equal(mark(part, [1]), 2);
  assert.equal(mark(part, [1, 2, 3]), 2);
  assert.equal(mark(part, [1, 2, 3, 4]), 0); // Picking everything earns nothing.
});

test("true or false is marked, and no answer is not false", () => {
  const item = question("true_false", {
    answerKey: { correctBoolean: false },
    scoring: { negativeMarksPerWrong: 1 },
  });
  assert.equal(markAnswer(item, { booleanValue: false }, 2), 2);
  assert.equal(markAnswer(item, { booleanValue: true }, 2), 0);
  assert.equal(markAnswer(item, {}, 2), 0);
  assert.equal(markAnswer(item, null, 2), 0);
});

test("numbers are right within the tolerance", async () => {
  const mark = (item, numericValue) => markAnswer(item, { numericValue }, 2);
  const item = numerical(
    { value: 2.5, tolerance: 0.1 },
    { configuration: { unit: "kg" } },
  );
  for (const value of [2.4, 2.5, 2.6]) assert.equal(mark(item, value), 2);
  for (const value of [2.39, 2.61, -2.5]) assert.equal(mark(item, value), 0);
  assert.equal(mark(item, undefined), 0);
  assert.equal(mark(numerical({ value: 0.3 }), 0.1 + 0.2), 2);
  assert.equal(mark(numerical({ value: 100 }), 100.01), 0);
  assert.equal(mark(numerical({ value: 0 }), 0), 2);
  assert.equal(item.configuration.unit, "kg");
  await assert.rejects(
    numerical({ value: 1, tolerance: -1 }).validate(),
    /tolerance/,
  );
  const response = new models.StudentAssessmentResponseModel({
    tenantId: newId(),
    numericValue: "2.5 kg",
  });
  await assert.rejects(response.validate(), /numericValue/);
});

test("blanks accept listed values, spaces, capitals and numbers", () => {
  const item = gaps(
    "fill_blank",
    [
      { acceptedValues: ["Addis Ababa", "Finfinne"] },
      { acceptedValues: ["2.5"], numericTolerance: 0.1 },
    ],
    proportional,
  );
  assert.equal(markAnswer(item, written(" addis  ababa ", "2.6"), 4), 4);
  assert.equal(markAnswer(item, written("Finfinne", "3"), 4), 2);
  assert.equal(markAnswer(item, written("", ""), 4), 0);
  const output = gaps("fill_blank", [
    { acceptedValues: ["True 1"], caseSensitive: "yes" },
  ]);
  assert.equal(markAnswer(output, written("True\n1\n"), 1), 1);
  assert.equal(markAnswer(output, written("true 1"), 1), 0);
});

test("matching and ordering keep their own marking", () => {
  const lines = entries(["a", "b", "c"]);
  const item = question("ordering", {
    lines,
    answerKey: { acceptedOrders: [{ lineIds: pick(lines, [3, 1, 2]) }] },
  });
  assert.deepEqual(publishErrors(item), []);
  const answer = { orderedLineIds: pick(lines, [3, 1, 2]) };
  assert.equal(markAnswer(item, answer, 3), 3);
});

test("the system refuses what a person must mark", () => {
  assert.throws(() => markAnswer(question("essay"), {}, 5), /person/);
  assert.throws(
    () =>
      markAnswer(choice("single_choice", [1]), { answerMethod: "paper" }, 5),
    /paper/,
  );
  assert.throws(() => markAnswer(question("numerical"), {}, 5), /answerKey/);
});

test("the reference answer is separate from the key and hidden", () => {
  const { schema } = models.QuestionModel;
  for (const field of ["referenceAnswer", "answerKey", "rubric"]) {
    assert.equal(schema.path(field).options.select, false, field);
  }
  assert.equal(
    schema.path("answerKey").schema.path("referenceAnswer"),
    undefined,
  );
  const item = question("essay", {
    referenceAnswer: { text: "Because...", keyPoints: ["Cause", "Effect"] },
  });
  assert.deepEqual([...item.referenceAnswer.keyPoints], ["Cause", "Effect"]);
});

test("uploads follow the limits of the question", () => {
  const item = question("file_submission", {
    configuration: {
      allowedMimeTypes: ["application/pdf", "image/*"],
      maxFiles: 2,
      maxFileSizeBytes: 1000,
    },
  });
  const file = { mimeType: "application/pdf", size: 1000 };
  assert.deepEqual(
    fileErrors(item, [file, { ...file, mimeType: "image/png" }]),
    [],
  );
  assert.match(fileErrors(item, [file, file, file]).join(), /at most 2/);
  assert.match(fileErrors(item, [{ ...file, size: 1001 }]).join(), /too large/);
  assert.match(
    fileErrors(item, [{ ...file, mimeType: "text/html" }]).join(),
    /not accepted/,
  );
  const noLimit = question("file_submission", {
    configuration: {
      ...pdf.configuration,
      maxFiles: null,
      maxFileSizeBytes: null,
    },
  });
  assert.deepEqual(fileErrors(noLimit, [file, file, file]), []);
});

test("a published file question goes through an exam without an answer key", () => {
  const item = question("file_submission", pdf);
  assert.equal(item.gradingMode, "manual");
  assert.equal(item.answerKey, undefined);
  assert.throws(() => markAnswer(item, { filePaths: ["a.pdf"] }, 5), /person/);
});
