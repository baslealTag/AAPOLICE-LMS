// Publish checks, automatic marking and upload limits for every question type.
// What each type stores and how it is compared: utils/questionTypes.js.
//
// Load the question with .select("+answerKey") first.

const { QUESTION_TYPES } = require("../../utils/questionTypes");
const matchingAndOrdering = require("./matchingAndOrdering");

const { MARKING_VERSION, marksFor, requireAnswerKey, ids, hasRepeats, looks } =
  matchingAndOrdering;

const MIN_OPTIONS = 2;
// These have their own checks and marking.
const MATCHING_AND_ORDERING = ["matching", "ordering", "ordering_choice"];

// ---- Publishing ----

const optionErrors = (question, key) => {
  const errors = [];
  const optionIds = ids(question.options.map(({ _id }) => _id));
  const correct = ids(key.correctOptionIds);
  // An empty limit is stored as null or undefined.
  const fewest = question.configuration.minSelections ?? 0;
  const most = question.configuration.maxSelections ?? optionIds.length;

  if (optionIds.length < MIN_OPTIONS) {
    errors.push(`Add at least ${MIN_OPTIONS} options.`);
  }
  if (hasRepeats(looks(question.options))) {
    errors.push("Two options are the same.");
  }
  if (hasRepeats(correct) || !correct.every((id) => optionIds.includes(id))) {
    errors.push("A correct option is repeated or not in the list.");
  }
  if (question.type !== "multiple_choice") {
    if (correct.length !== 1) errors.push("Choose exactly one correct option.");
    return errors;
  }
  if (!correct.length) errors.push("Choose at least one correct option.");
  if (fewest > most || most > optionIds.length) {
    errors.push("The number of choices a student may pick is not possible.");
  }
  if (correct.length < fewest || correct.length > most) {
    errors.push("The limits do not let a student pick the correct options.");
  }
  return errors;
};

const booleanErrors = (question, key) =>
  typeof key.correctBoolean === "boolean" ? [] : ["Choose true or false."];

const blankErrors = (question, key) => {
  const errors = [];
  const blankIds = ids(question.blanks.map(({ _id }) => _id));
  const answers = new Map(
    key.blankAnswers.map((answer) => [String(answer.blankId), answer]),
  );
  const values = (id) =>
    (answers.get(id)?.acceptedValues || []).filter(Boolean);

  if (
    answers.size !== key.blankAnswers.length ||
    ![...answers.keys()].every((id) => blankIds.includes(id))
  ) {
    errors.push("An answer is repeated or belongs to no blank.");
  }
  if (question.gradingMode !== "automatic") return errors;
  if (!blankIds.every((id) => values(id).length)) {
    errors.push(
      "Give every blank an accepted answer, or let a person mark it.",
    );
  }
  if (
    key.blankAnswers.some(
      ({ numericTolerance, acceptedValues }) =>
        numericTolerance != null &&
        !acceptedValues.every((value) => asNumber(value) !== null),
    )
  ) {
    errors.push("A blank with a tolerance needs numbers as answers.");
  }
  return errors;
};

const numberErrors = (question, key) =>
  Number.isFinite(key.numericalAnswer?.value)
    ? []
    : ["Set the expected number."];

const KEY_CHECKS = {
  one_option: optionErrors,
  option_set: optionErrors,
  boolean: booleanErrors,
  blanks: blankErrors,
  number: numberErrors,
};

// What the teacher must fix before publishing. An empty list means ready.
const publishErrors = (question) => {
  const { responseShape, comparison, gradingModes } =
    QUESTION_TYPES[question.type];
  const errors = [];
  if (gradingModes.length && !question.gradingMode) {
    errors.push("Choose who marks this question.");
  } else if (
    question.gradingMode &&
    !gradingModes.includes(question.gradingMode)
  ) {
    errors.push("This type of question cannot be marked that way.");
  }
  if (MATCHING_AND_ORDERING.includes(question.type)) {
    return [...errors, ...matchingAndOrdering.publishErrors(question)];
  }
  if (responseShape === "blanks" && !question.blanks.length) {
    errors.push("Add at least one blank.");
  }
  if (
    responseShape === "files" &&
    !question.configuration.allowedMimeTypes.length
  ) {
    errors.push("Choose the file types to accept.");
  }
  // Blanks that a person marks may have no answer key at all.
  if (
    comparison &&
    (question.answerKey || question.gradingMode === "automatic")
  ) {
    errors.push(
      ...KEY_CHECKS[comparison](question, requireAnswerKey(question)),
    );
  }
  return errors;
};

// ---- Marking ----

// Each marker returns the correct part of the answer (0 to 1) and the number of
// wrong answers that lose marks. No answer is never wrong.
const NO_ANSWER = { fraction: 0, wrong: 0 };
const rightOrWrong = (right) => ({
  fraction: right ? 1 : 0,
  wrong: right ? 0 : 1,
});

const oneOptionScore = (question, key, { selectedOptionIds }) => {
  const picked = ids(selectedOptionIds);
  if (!picked.length) return NO_ANSWER;
  return rightOrWrong(
    picked.length === 1 && picked[0] === String(key.correctOptionIds[0]),
  );
};

// A wrong pick cancels a right one, so picking every option earns nothing extra.
const optionSetScore = (question, key, { selectedOptionIds }) => {
  const picked = [...new Set(ids(selectedOptionIds))];
  const correct = ids(key.correctOptionIds);
  const right = picked.filter((id) => correct.includes(id)).length;
  const wrong = picked.length - right;
  return { fraction: Math.max(0, right - wrong) / correct.length, wrong };
};

const booleanScore = (question, key, { booleanValue }) =>
  typeof booleanValue === "boolean"
    ? rightOrWrong(booleanValue === key.correctBoolean)
    : NO_ANSWER;

const asNumber = (text) => {
  const value = Number(text);
  return String(text).trim() !== "" && Number.isFinite(value) ? value : null;
};

// The small extra is for decimals: 2.6 - 2.5 is not exactly 0.1 in JavaScript.
const isClose = (value, expected, tolerance) =>
  Math.abs(value - expected) <=
  tolerance +
    4 * Number.EPSILON * Math.max(Math.abs(value), Math.abs(expected));

const numberScore = (question, key, { numericValue }) => {
  if (!Number.isFinite(numericValue)) return NO_ANSWER;
  const { value, tolerance } = key.numericalAnswer;
  return rightOrWrong(isClose(numericValue, value, tolerance));
};

// Extra spaces and line breaks never matter. Capitals do when caseSensitive.
const plain = (text, caseSensitive) => {
  const clean = String(text).normalize("NFC").trim().replace(/\s+/g, " ");
  return caseSensitive === "yes" ? clean : clean.toLowerCase();
};

const isAccepted = (value, answer) => {
  const { acceptedValues, caseSensitive, numericTolerance } = answer;
  if (numericTolerance != null) {
    const number = asNumber(value);
    return (
      number !== null &&
      acceptedValues.some((accepted) =>
        isClose(number, Number(accepted), numericTolerance),
      )
    );
  }
  return acceptedValues.some(
    (accepted) =>
      plain(accepted, caseSensitive) === plain(value, caseSensitive),
  );
};

const blanksScore = (question, key, { blankValues }) => {
  const written = new Map(
    (blankValues || [])
      .filter(({ value }) => value?.trim())
      .map(({ blankId, value }) => [String(blankId), value]),
  );
  const right = key.blankAnswers.filter((answer) => {
    const value = written.get(String(answer.blankId));
    return value !== undefined && isAccepted(value, answer);
  }).length;
  return {
    fraction: right / question.blanks.length,
    wrong: written.size - right,
  };
};

const SCORES = {
  one_option: oneOptionScore,
  option_set: optionSetScore,
  boolean: booleanScore,
  blanks: blanksScore,
  number: numberScore,
};

// Marks for one answer. maximumMarks comes from the attempt item, not from
// question.defaultMarks. No answer earns 0, and marks never go below 0. Call it
// only when the attempt item's gradingMode is automatic.
const markAnswer = (question, response, maximumMarks) => {
  if (MATCHING_AND_ORDERING.includes(question.type)) {
    return matchingAndOrdering.markAnswer(question, response, maximumMarks);
  }
  const { comparison } = QUESTION_TYPES[question.type];
  if (!comparison) {
    throw new Error(`A person marks questions of type ${question.type}`);
  }
  if (response?.answerMethod === "paper") {
    throw new Error("An answer on paper is marked by a person");
  }
  const key = requireAnswerKey(question);
  const { fraction, wrong } = SCORES[comparison](question, key, response || {});
  return marksFor(question.scoring, maximumMarks, fraction, wrong);
};

// ---- Uploads ----

const isAllowedType = (mimeType, allowed) =>
  allowed.some((entry) =>
    entry.endsWith("/*")
      ? mimeType.startsWith(entry.slice(0, -1))
      : mimeType === entry,
  );

// Checks a student's files, each { mimeType, size in bytes }, before they are
// saved. The paths go in StudentAssessmentResponseModel.filePaths.
const fileErrors = ({ configuration }, files) => {
  const { allowedMimeTypes, maxFiles, maxFileSizeBytes } = configuration;
  const errors = [];
  if (files.length > (maxFiles ?? Infinity)) {
    errors.push(`Upload at most ${maxFiles} file(s).`);
  }
  if (
    allowedMimeTypes.length &&
    !files.every(({ mimeType }) => isAllowedType(mimeType, allowedMimeTypes))
  ) {
    errors.push("This type of file is not accepted.");
  }
  if (files.some(({ size }) => size > (maxFileSizeBytes ?? Infinity))) {
    errors.push("A file is too large.");
  }
  return errors;
};

module.exports = { MARKING_VERSION, publishErrors, markAnswer, fileErrors };
