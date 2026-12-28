const { test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const models = require("../models");
const {
  paperItems,
  paperPublishErrors,
} = require("../services/Assessment/paperAssessment");
const { markAnswer } = require("../services/Assessment/matchingAndOrdering");

const newId = () => new mongoose.Types.ObjectId();
const make = (name, fields = {}) =>
  new models[name]({ tenantId: newId(), ...fields });
const section = (marks, fields = {}) => ({
  kind: "task",
  taskPrompt: { en: "Section", am: "ክፍል" },
  marks,
  gradingMode: "manual",
  ...fields,
});
// The items go in one section, as in an exam without parts.
const paperExam = ({ items = [section(20), section(30)], ...fields } = {}) =>
  make("AssessmentVersionModel", {
    deliveryMode: "paper",
    sections: [{ items }],
    timing: { availableFrom: new Date("2027-01-20T06:00:00Z") },
    ...fields,
  });

test("assessments and answers are online unless set to paper", async () => {
  const version = make("AssessmentVersionModel");
  const attempt = make("AssessmentAttemptModel");
  assert.equal(version.deliveryMode, "online");
  assert.equal(attempt.deliveryMode, "online");
  assert.equal(attempt.paper, undefined);
  // An answer never guesses: a paper answer saved as "system" would get 0.
  const answer = { attemptId: newId(), slotId: newId() };
  await assert.rejects(
    make("StudentAssessmentResponseModel", answer).validate(),
    /answerMethod/,
  );
  await make("StudentAssessmentResponseModel", {
    ...answer,
    answerMethod: "paper",
  }).validate();
  await assert.rejects(
    make("AssessmentVersionModel", { deliveryMode: "oral" }).validate(),
    /deliveryMode/,
  );
});

test("a paper attempt keeps its script number, scans and typist", async () => {
  const attempt = make("AssessmentAttemptModel", {
    deliveryMode: "paper",
    status: "submitted",
    paper: { scriptNumber: " 0042 ", scanFilePaths: ["scans/0042.pdf"] },
  });
  await attempt.validate();
  assert.equal(attempt.paper.scriptNumber, "0042");
  assert.deepEqual([...attempt.paper.scanFilePaths], ["scans/0042.pdf"]);

  const enteredBy = newId();
  const record = make("AssessmentGradingRecordModel", {
    responseId: newId(),
    attemptId: newId(),
    slotId: newId(),
    method: "manual",
    enteredBy,
  });
  await record.validate();
  assert.equal(String(record.enteredBy), String(enteredBy));

  const absent = make("StudentAssessmentAssignmentModel", { status: "absent" });
  await absent.validate();
});

test("a paper exam with one mark for each section can be published", () => {
  assert.deepEqual(paperPublishErrors(paperExam()), []);
});

test("paper checks do not apply to online assessments", () => {
  const online = make("AssessmentVersionModel", { shuffleItems: "yes" });
  assert.deepEqual(paperPublishErrors(online), []);
});

test("paper exams refuse settings that only work online", () => {
  const cases = [
    [{ items: [] }, /at least one item/],
    [{ items: [section(5, { kind: "pool" })] }, /random/],
    [{ items: [section(5, { gradingMode: "automatic" })] }, /manual/],
    [{ items: [section(0)] }, /more than 0/],
    [{ items: [section(undefined)] }, /more than 0/],
    [{ shuffleItems: "yes" }, /mixing/],
    [{ shuffleOptions: "yes" }, /mixing/],
    [{ lateSubmission: { allowed: "yes" } }, /late/],
    [{ attempts: { maximumAttempts: 2 } }, /one attempt/],
    [{ timing: {} }, /date/],
  ];
  for (const [fields, message] of cases) {
    const errors = paperPublishErrors(paperExam(fields));
    assert.equal(errors.length, 1, String(message));
    assert.match(errors[0], message);
  }
});

const hybridExam = (items, fields = {}) =>
  paperExam({ deliveryMode: "hybrid", items, ...fields });
const onlineItem = {
  kind: "pool",
  answerMethod: "system",
  marks: 2,
  gradingMode: "automatic",
};
const onPaper = (fields) => section(30, { answerMethod: "paper", ...fields });

test("a hybrid exam has online items and items on paper", async () => {
  const exam = hybridExam([onlineItem, onPaper()], { shuffleItems: "yes" });
  await exam.validate();
  assert.deepEqual(paperPublishErrors(exam), []);
  assert.deepEqual(
    paperItems(exam).map(({ marks }) => marks),
    [30],
  );
  assert.equal(paperItems(paperExam()).length, 2);
  assert.equal(
    paperItems(
      make("AssessmentVersionModel", { sections: [{ items: [section(5)] }] }),
    ).length,
    0,
  );
  await make("AssessmentAttemptModel", { deliveryMode: "hybrid" }).validate();
  await assert.rejects(
    hybridExam([{ ...onlineItem, answerMethod: "hybrid" }]).validate(),
    /answerMethod/,
  );
});

test("a hybrid exam refuses settings that would harm its paper part", () => {
  const cases = [
    [{ lateSubmission: { allowed: "yes" } }, /late/],
    [{ attempts: { maximumAttempts: 2 } }, /one attempt/],
    [{ visibility: { correctAnswers: "after_submission" } }, /correct answers/],
  ];
  for (const [fields, message] of cases) {
    const errors = paperPublishErrors(
      hybridExam([onlineItem, onPaper()], fields),
    );
    assert.equal(errors.length, 1, String(message));
    assert.match(errors[0], message);
  }
});

test("a question that only shows instructions needs no marks", () => {
  const instructions = {
    kind: "question",
    questionId: make("QuestionModel", { type: "description" }),
  };
  const paper = paperExam({ items: [instructions, section(20)] });
  assert.deepEqual(paperPublishErrors(paper), []);
  assert.equal(paperItems(paper).length, 1);
  const hybrid = hybridExam([instructions, onlineItem, onPaper()]);
  assert.deepEqual(paperPublishErrors(hybrid), []);
  const empty = paperExam({ items: [instructions] });
  assert.match(paperPublishErrors(empty)[0], /at least one item/);
});

test("one pool slot can hold an answer for each drawn question", () => {
  const indexes = models.StudentAssessmentResponseModel.schema.indexes();
  const [fields] = indexes.find(([, options]) => options.unique);
  assert.deepEqual(Object.keys(fields), [
    "tenantId",
    "attemptId",
    "slotId",
    "questionId",
  ]);
});

test("a question is answered in the system unless set to paper", async () => {
  const question = (fields) =>
    make("QuestionModel", {
      type: "essay",
      questionLang: "en",
      stem: "Example",
      ...fields,
    });
  assert.equal(question().answerMethod, "system");
  await question({ answerMethod: "paper" }).validate();
  await assert.rejects(
    question({ answerMethod: "manual" }).validate(),
    /answerMethod/,
  );
});

test("an online exam refuses an item answered on paper", () => {
  const exam = make("AssessmentVersionModel", {
    sections: [{ items: [onPaper()] }],
  });
  assert.match(paperPublishErrors(exam)[0], /Choose hybrid/);
});

test("a hybrid exam checks its split and only its paper items", () => {
  const cases = [
    [[], /needs items on screen/],
    [[onlineItem], /needs items on screen/],
    [[onPaper()], /needs items on screen/],
    [[onlineItem, section(30)], /every item/],
    [[onlineItem, onPaper({ kind: "pool" })], /random/],
    [[onlineItem, onPaper({ gradingMode: "automatic" })], /manual/],
    [[onlineItem, onPaper({ marks: 0 })], /more than 0/],
  ];
  for (const [items, message] of cases) {
    const errors = paperPublishErrors(hybridExam(items));
    assert.equal(errors.length, 1, String(message));
    assert.match(errors[0], message);
  }
});

test("automatic marking refuses an answer that is on paper", () => {
  const question = make("QuestionModel", { type: "ordering", answerKey: {} });
  assert.throws(
    () => markAnswer(question, { answerMethod: "paper" }, 5),
    /on paper/,
  );
});
