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
const paperExam = (fields = {}) =>
  make("AssessmentVersionModel", {
    deliveryMode: "paper",
    items: [section(20), section(30)],
    timing: { availableFrom: new Date("2027-01-20T06:00:00Z") },
    ...fields,
  });

test("assessments and answers are online unless set to paper", async () => {
  const version = make("AssessmentVersionModel");
  const attempt = make("AssessmentAttemptModel");
  assert.equal(version.deliveryMode, "online");
  assert.equal(attempt.deliveryMode, "online");
  assert.equal(attempt.paper, undefined);
  assert.equal(
    make("StudentAssessmentResponseModel").answerSource,
    "student",
  );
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
  const record = make("AssessmentGradingRecordModel", { enteredBy });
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
  deliveryMode: "online",
  marks: 2,
  gradingMode: "automatic",
};
const onPaper = (fields) => section(30, { deliveryMode: "paper", ...fields });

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
    paperItems(make("AssessmentVersionModel", { items: [section(5)] })).length,
    0,
  );
  await make("AssessmentAttemptModel", { deliveryMode: "hybrid" }).validate();
  await assert.rejects(
    hybridExam([{ ...onlineItem, deliveryMode: "hybrid" }]).validate(),
    /deliveryMode/,
  );
});

test("a hybrid exam checks its split and only its paper items", () => {
  const cases = [
    [[], /needs online items and items on paper/],
    [[onlineItem], /needs online items and items on paper/],
    [[onPaper()], /needs online items and items on paper/],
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
    () => markAnswer(question, { answerSource: "paper" }, 5),
    /on paper/,
  );
});
