// Checks and marking rules for the question types matching, ordering and
// ordering_choice. questionMarking.js uses them, together with the other types.
// Plan: models/designs/MATCHING_AND_ORDERING_QUESTIONS.md
//
// Both functions need the answer key, which normal queries leave out:
// QuestionModel.findById(id).select("+answerKey")

const MIN_LEFT = 2;
const MIN_LINES = 3; // With 2 lines, the mixed order would give the answer away.
const MAX_LINES = 10;
const MIN_OPTIONS = 2;

// Stored with each score as gradingRecord.graderAdapter.version. Raise it when
// a marking rule below changes.
const MARKING_VERSION = "1";

const ids = (list) => (list || []).map(String);
const hasRepeats = (list) => new Set(list).size !== list.length;
const sameList = (a, b) =>
  a.length === b.length && a.every((value, index) => value === b[index]);

// Two entries look the same to a student when both text and picture match.
const looks = (entries) =>
  entries.map(({ label, filePath }) => JSON.stringify([label, filePath || ""]));

// Every line once: nothing missing, repeated or unknown.
const isFullOrder = (order, lineIds) =>
  order.length === lineIds.length &&
  !hasRepeats(order) &&
  order.every((id) => lineIds.includes(id));

const requireAnswerKey = (question) => {
  if (!question.answerKey) {
    throw new Error('Load the question with select("+answerKey")');
  }
  return question.answerKey;
};

const matchingErrors = (question, key) => {
  const errors = [];
  const leftIds = ids(question.matchingLeft.map(({ _id }) => _id));
  const rightIds = ids(question.matchingRight.map(({ _id }) => _id));
  const keyLeft = ids(key.correctPairs.map(({ leftId }) => leftId));
  const keyRight = ids(key.correctPairs.map(({ rightId }) => rightId));

  if (leftIds.length < MIN_LEFT) {
    errors.push(`Add at least ${MIN_LEFT} items on the left.`);
  }
  if (!isFullOrder(keyLeft, leftIds)) {
    errors.push("Give each item on the left exactly one answer.");
  }
  if (!keyRight.every((id) => rightIds.includes(id))) {
    errors.push("A pair has an answer that is not in the right column.");
  }
  if (
    question.configuration.allowOptionReuse !== "yes" &&
    hasRepeats(keyRight)
  ) {
    errors.push("Two pairs have the same answer, but reuse is not allowed.");
  }
  if (hasRepeats(looks(question.matchingRight))) {
    errors.push("Two answers on the right are the same.");
  }
  return errors;
};

const lineErrors = (question) => {
  const errors = [];
  const count = question.lines.length;
  if (count < MIN_LINES || count > MAX_LINES) {
    errors.push(`Use ${MIN_LINES} to ${MAX_LINES} lines.`);
  }
  if (hasRepeats(looks(question.lines))) errors.push("Two lines are the same.");
  return errors;
};

const orderingErrors = (question, key) => {
  const errors = lineErrors(question);
  const lineIds = ids(question.lines.map(({ _id }) => _id));
  if (!key.acceptedOrders.length) errors.push("Set the right order.");
  if (
    !key.acceptedOrders.every((order) =>
      isFullOrder(ids(order.lineIds), lineIds),
    )
  ) {
    errors.push("Each right order must have every line once.");
  }
  return errors;
};

const orderingChoiceErrors = (question, key) => {
  const errors = lineErrors(question);
  const lineIds = ids(question.lines.map(({ _id }) => _id));
  const optionIds = ids(question.options.map(({ _id }) => _id));
  const sequences = question.options.map(({ sequence }) => ids(sequence));
  const correct = ids(key.correctOptionIds);

  if (optionIds.length < MIN_OPTIONS) {
    errors.push(`Add at least ${MIN_OPTIONS} options.`);
  }
  if (!sequences.every((sequence) => isFullOrder(sequence, lineIds))) {
    errors.push("Each option must have every line once.");
  }
  if (hasRepeats(sequences.map(String))) {
    errors.push("Two options have the same order.");
  }
  if (correct.length !== 1 || !optionIds.includes(correct[0])) {
    errors.push("Choose exactly one correct option.");
  }
  return errors;
};

const CHECKS = {
  matching: matchingErrors,
  ordering: orderingErrors,
  ordering_choice: orderingChoiceErrors,
};

// What the teacher must fix before publishing. An empty list means ready.
const publishErrors = (question) => {
  const check = CHECKS[question.type];
  if (!check) throw new Error(`No checks here for type ${question.type}`);
  return check(question, requireAnswerKey(question));
};

// How many lines are followed by the right next line.
const correctNeighbours = (answer, accepted) =>
  accepted
    .slice(1)
    .filter(
      (id, index) => answer.indexOf(id) === answer.indexOf(accepted[index]) + 1,
    ).length;

// Each marker returns the correct part of the answer (0 to 1) and the number of
// wrong picks that lose marks.
const matchingScore = (question, key, response) => {
  const chosen = new Map(
    (response.matchValues || [])
      .filter(({ rightId }) => rightId)
      .map(({ leftId, rightId }) => [String(leftId), String(rightId)]),
  );
  const right = key.correctPairs.filter(
    ({ leftId, rightId }) => chosen.get(String(leftId)) === String(rightId),
  ).length;
  return {
    fraction: right / question.matchingLeft.length,
    wrong: chosen.size - right,
  };
};

const orderingScore = (question, key, response) => {
  const answer = ids(response.orderedLineIds);
  const lineIds = ids(question.lines.map(({ _id }) => _id));
  if (!isFullOrder(answer, lineIds)) return { fraction: 0, wrong: 0 };
  // With several accepted orders, the student gets the best score among them.
  const best = Math.max(
    ...key.acceptedOrders.map((order) =>
      correctNeighbours(answer, ids(order.lineIds)),
    ),
  );
  return { fraction: best / (lineIds.length - 1), wrong: 0 };
};

const orderingChoiceScore = (question, key, response) => {
  const answer = ids(response.selectedOptionIds);
  if (!answer.length) return { fraction: 0, wrong: 0 };
  const right = sameList(answer, ids(key.correctOptionIds));
  return { fraction: right ? 1 : 0, wrong: right ? 0 : 1 };
};

const SCORES = {
  matching: matchingScore,
  ordering: orderingScore,
  ordering_choice: orderingChoiceScore,
};

// Turns the correct part of an answer into marks, for every question type.
const marksFor = (
  { partialCredit, negativeMarksPerWrong },
  maximumMarks,
  fraction,
  wrong,
) => {
  const earned =
    partialCredit === "proportional" || fraction === 1
      ? maximumMarks * fraction
      : 0;
  const marks = Math.max(0, earned - wrong * negativeMarksPerWrong);
  return Math.round((marks + Number.EPSILON) * 100) / 100;
};

// Marks for one answer. maximumMarks comes from the attempt item, not from
// question.defaultMarks. A missing answer earns 0, and marks never go below 0.
const markAnswer = (question, response, maximumMarks) => {
  const score = SCORES[question.type];
  if (!score) throw new Error(`No marking here for type ${question.type}`);
  if (response?.answerMethod === "paper") {
    throw new Error("An answer on paper is marked by a person");
  }
  const key = requireAnswerKey(question);
  const { fraction, wrong } = score(question, key, response || {});
  return marksFor(question.scoring, maximumMarks, fraction, wrong);
};

module.exports = {
  MARKING_VERSION,
  publishErrors,
  markAnswer,
  correctNeighbours,
  marksFor,
  requireAnswerKey,
  ids,
  hasRepeats,
  looks,
};
