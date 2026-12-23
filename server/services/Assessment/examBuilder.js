// Builds the exam each student gets: which questions, in which order. Two ways:
// everyone gets the same questions mixed, or each student gets random questions
// from pools, by difficulty. Plan: models/designs/EXAM_RANDOMIZATION.md
//
// Publishing: await fixPools(version), then allocationErrors must be empty.
// Starting:   buildAttemptItems, once, saved in the attempt. Never build it
//             again for the same attempt, and never mix in the browser.
// Both need the questions from loadQuestions(version). A published version never
// changes, so when starting, load them once and keep them in memory.
// Showing:    attemptSections puts the saved items back under their sections.

const { randomInt } = require("node:crypto");
const { QUESTION_TYPES } = require("../../utils/questionTypes");
const QuestionModel = require("../../models/Question/QuestionModel");
const { correctNeighbours } = require("./matchingAndOrdering");
const { paperItems } = require("./paperAssessment");

const LOW_POOL_RATIO = 3; // Warn when a pool has fewer than 3 times its draw.
const LINE_SHUFFLE_TRIES = 50;
const CHOICE_TYPES = ["single_choice", "multiple_choice", "ordering_choice"];

const familyOf = ({ familyId, _id }) => String(familyId || _id);
// The id of a reference, loaded with populate or not.
const idOf = (value) => String(value?._id ?? value);
const isPool = ({ kind }) => kind === "pool";
const poolItems = (version) => version.items.filter(isPool);
const byId = (questions) =>
  new Map(questions.map((question) => [String(question._id), question]));

// Fisher-Yates with a secure random source, so every order is equally likely.
const shuffle = (list) => {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

// ---- Publishing ----

const sectionOf = (version, { sectionId }) =>
  version.sections.find(({ _id }) => String(_id) === String(sectionId));

// The question types a pool may draw, from its own list and its section's.
// null = any type.
const allowedTypes = (version, item) => {
  const lists = [item.pool.types, sectionOf(version, item)?.types || []].filter(
    ({ length }) => length,
  );
  if (!lists.length) return null;
  return lists.reduce((all, list) => all.filter((type) => list.includes(type)));
};

const poolFilter = (tenantId, { bankId, difficulty, tags }, types) => ({
  tenantId,
  bankId,
  difficulty,
  status: "published",
  type: types ? { $in: types, $ne: "description" } : { $ne: "description" },
  ...(tags.length && { tags: { $all: tags } }),
});

const newestPerFamily = (questions) => {
  const newest = new Map();
  for (const question of questions) {
    const known = newest.get(familyOf(question));
    if (!known || question.version > known.version) {
      newest.set(familyOf(question), question);
    }
  }
  return [...newest.values()];
};

// Fills pool.questionIds of every pool with source "bank", so a question added
// to the bank later cannot reach only the students who start late. Leaves out
// questions that every student already gets as a fixed item.
const fixPools = async (version) => {
  const { tenantId } = version;
  const fixedIds = version.items.map(({ questionId }) => questionId?._id);
  const fixed = await QuestionModel.find({
    tenantId,
    _id: { $in: fixedIds.filter(Boolean) },
  }).select("familyId");
  const fixedFamilies = new Set(fixed.map(familyOf));

  for (const item of poolItems(version)) {
    const { pool } = item;
    if (pool.source === "picked") continue;
    if (!pool.bankId || !pool.difficulty) {
      pool.questionIds = [];
      continue;
    }
    const found = await QuestionModel.find(
      poolFilter(tenantId, pool, allowedTypes(version, item)),
    ).select("familyId version");
    pool.questionIds = newestPerFamily(found)
      .filter((question) => !fixedFamilies.has(familyOf(question)))
      .map(({ _id }) => _id);
  }
};

// Every question of the version, with the answer key. Never send these to a
// student as they are.
const loadQuestions = (version) => {
  const ids = version.items.flatMap(({ questionId, pool }) => [
    ...(questionId ? [questionId._id] : []),
    ...(pool?.questionIds || []),
  ]);
  return QuestionModel.find({
    tenantId: version.tenantId,
    _id: { $in: ids },
  }).select("+answerKey");
};

const titleOf = ({ title }) => title?.en || title?.am || "";

// Such as "Very easy", or "Part 1, very easy" in a section.
const rowName = (version, item) => {
  const name = (item.pool?.difficulty || "pool").replace("_", " ");
  const section = sectionOf(version, item);
  return section
    ? `${titleOf(section)}, ${name}`
    : name.replace(/^./, (c) => c.toUpperCase());
};

// Whether a question can be marked this way: its type must allow it, and the
// system can mark only a question prepared for that.
const canMark = (question, gradingMode) =>
  QUESTION_TYPES[question.type].gradingModes.includes(gradingMode) &&
  (gradingMode === "manual" || question.gradingMode === "automatic");

const poolErrors = (version, item, questions) => {
  const { pool } = item;
  if (!pool?.difficulty) return ["Choose a difficulty for every pool row."];
  const row = rowName(version, item);
  const types = allowedTypes(version, item);
  const errors = [];
  const found = pool.questionIds.map((id) => questions.get(idOf(id)));

  if (pool.source === "bank" && !pool.bankId) {
    errors.push(`${row}: choose a question bank.`);
  }
  if (!pool.drawCount) {
    errors.push(`${row}: set how many questions each student gets.`);
  } else if (found.length < pool.drawCount) {
    errors.push(
      `${row}: each student gets ${pool.drawCount}, but only ${found.length} can be used.`,
    );
  }
  if (found.some((question) => question?.status !== "published")) {
    errors.push(`${row}: a question is missing or not published.`);
  }
  const known = found.filter(Boolean);
  if (known.some(({ difficulty }) => difficulty !== pool.difficulty)) {
    errors.push(`${row}: a question has another difficulty.`);
  }
  if (
    known.some(
      ({ type }) => type === "description" || (types && !types.includes(type)),
    )
  ) {
    errors.push(`${row}: a question has a type that is not allowed.`);
  }
  if (known.some((question) => !canMark(question, question.gradingMode))) {
    errors.push(`${row}: the way a question is marked does not fit it.`);
  }
  return errors;
};

const isInstructions = (item, questions) =>
  item.kind === "question" &&
  questions.get(idOf(item.questionId))?.type === "description";

// Whether every item is in a section that accepts it. Tasks and instructions
// have no question type, so they fit any section.
const sectionErrors = (version, questions) => {
  const { sections, items } = version;
  if (items.some((item) => item.sectionId && !sectionOf(version, item))) {
    return ["An item is in a section that does not exist."];
  }
  if (!sections.length) return [];
  const errors = [];
  if (items.some((item) => !item.sectionId)) {
    errors.push("Put every item in a section.");
  }
  for (const section of sections) {
    const title = titleOf(section);
    if (!title) errors.push("Give every section a title.");
    const scored = items.filter(
      (item) =>
        sectionOf(version, item) === section &&
        !isInstructions(item, questions),
    );
    if (!scored.length) errors.push(`${title}: add at least one question.`);
    const misplaced = scored.some((item) => {
      const type =
        item.questionId && questions.get(idOf(item.questionId))?.type;
      return type && section.types.length && !section.types.includes(type);
    });
    if (misplaced) {
      errors.push(
        `${title}: a question has a type this section does not accept.`,
      );
    }
  }
  return errors;
};

const itemMarks = ({ kind, pool, marks }) =>
  (marks || 0) * (kind === "pool" ? pool?.drawCount || 0 : 1);

// Work in hundredths, because 0.1 + 0.2 is not exactly 0.3 in JavaScript.
const marksOf = (items) =>
  items.reduce((sum, item) => sum + Math.round(itemMarks(item) * 100), 0) / 100;

const allocatedMarks = (version) => marksOf(version.items);

// The marks of one section, to show beside its title.
const sectionMarks = (version, sectionId) =>
  marksOf(
    version.items.filter(
      (item) => String(item.sectionId) === String(sectionId),
    ),
  );

// What the teacher must fix before publishing. An empty list means ready.
const allocationErrors = (version, questionList) => {
  const questions = byId(questionList);
  const errors = sectionErrors(version, questions);
  const used = new Set();
  // paperPublishErrors checks the items on paper.
  const onPaper = new Set(paperItems(version));
  let repeated = false;
  const use = (id) => {
    const question = questions.get(idOf(id));
    if (!question) return;
    if (used.has(familyOf(question))) repeated = true;
    used.add(familyOf(question));
  };

  for (const item of version.items) {
    if (isPool(item)) {
      errors.push(...poolErrors(version, item, questions));
      (item.pool?.questionIds || []).forEach(use);
    } else if (item.kind === "question") {
      const question = questions.get(idOf(item.questionId));
      if (question?.status !== "published") {
        errors.push("A fixed question is missing or not published.");
      }
      if (
        question &&
        question.type !== "description" &&
        !onPaper.has(item) &&
        !canMark(question, item.gradingMode)
      ) {
        errors.push("The way a fixed question is marked does not fit it.");
      }
      use(item.questionId);
    } else if (item.gradingMode !== "manual") {
      errors.push("Set every task to manual marking.");
    }
  }
  const scored = version.items.filter(
    (item) => !isInstructions(item, questions),
  );
  if (!scored.length) errors.push("Add at least one question.");
  if (!scored.every(({ marks }) => marks > 0)) {
    errors.push("Give every question and pool row more than 0 marks.");
  }
  if (repeated) {
    errors.push("The same question is used twice. Use it in one place only.");
  }
  const sum = allocatedMarks(version);
  if (!(version.totalMarks > 0)) {
    errors.push("Set the total marks of the exam.");
  } else if (sum !== version.totalMarks) {
    errors.push(`The marks add up to ${sum}, not ${version.totalMarks}.`);
  }
  return [...new Set(errors)];
};

// Things the teacher may accept.
const allocationWarnings = (version) =>
  poolItems(version)
    .filter(
      ({ pool }) =>
        pool?.drawCount &&
        pool.questionIds.length >= pool.drawCount &&
        pool.questionIds.length < pool.drawCount * LOW_POOL_RATIO,
    )
    .map(
      (item) =>
        `${rowName(version, item)}: only ${item.pool.questionIds.length} questions for ${item.pool.drawCount}. Many students will get the same ones.`,
    );

// ---- Starting ----

// The order of the choices, or of the right column of a matching question.
const optionOrder = (version, question) => {
  if (question.type === "matching") {
    return shuffle(question.matchingRight.map(({ _id }) => _id));
  }
  const ids = question.options.map(({ _id }) => _id);
  const mix =
    CHOICE_TYPES.includes(question.type) &&
    version.shuffleOptions === "yes" &&
    question.configuration.shuffleOptions !== "no";
  return mix ? shuffle(ids) : ids;
};

// The starting order of an ordering question. Lines already in the right place
// next to each other would give marks for doing nothing, so look for an order
// without any.
const lineOrder = (question) => {
  if (question.type !== "ordering") return [];
  if (!question.answerKey) {
    throw new Error('Load the question with select("+answerKey")');
  }
  const accepted = question.answerKey.acceptedOrders.map(({ lineIds }) =>
    lineIds.map(String),
  );
  const given = (order) =>
    Math.max(
      0,
      ...accepted.map((right) => correctNeighbours(order.map(String), right)),
    );
  let best = shuffle(question.lines.map(({ _id }) => _id));
  for (let i = 0; i < LINE_SHUFFLE_TRIES && given(best) > 0; i += 1) {
    const next = shuffle(best);
    if (given(next) < given(best)) best = next;
  }
  return best;
};

// Mixes the entries that may move. The others keep their place. Nothing leaves
// its section, and an instruction inside a section starts a new group.
const mixInGroups = (entries) => {
  const result = [...entries];
  let places = [];
  const mix = () => {
    const moved = shuffle(places.map((place) => entries[place]));
    places.forEach((place, i) => {
      result[place] = moved[i];
    });
    places = [];
  };
  entries.forEach(({ instructions, fixed, section }, place) => {
    if (instructions || section !== entries[place - 1]?.section) mix();
    if (!instructions && !fixed) places.push(place);
  });
  mix();
  return result;
};

// The items to save in a new attempt.
const buildAttemptItems = (version, questionList) => {
  const questions = byId(questionList);
  const find = (id) => {
    const question = questions.get(idOf(id));
    if (!question) throw new Error(`Question ${id} is not loaded`);
    return question;
  };
  const onPaper = new Set(paperItems(version).map(({ _id }) => String(_id)));
  const place = new Map(version.sections.map(({ _id }, i) => [String(_id), i]));
  const sectionPlace = ({ sectionId }) => place.get(String(sectionId)) ?? -1;
  const slots = [...version.items].sort(
    (a, b) => sectionPlace(a) - sectionPlace(b) || a.sequence - b.sequence,
  );

  const entries = slots.flatMap((item) => {
    const drawn = isPool(item)
      ? shuffle(item.pool.questionIds).slice(0, item.pool.drawCount)
      : [item.questionId];
    return drawn.map((id) => {
      const question = item.kind === "task" ? null : find(id);
      return {
        item,
        question,
        instructions: question?.type === "description",
        fixed: onPaper.has(String(item._id)),
        section: sectionPlace(item),
      };
    });
  });
  const ordered =
    version.shuffleItems === "yes" ? mixInGroups(entries) : entries;

  // Items on paper are already printed, so only the others are mixed inside.
  return ordered.map(({ item, question, fixed }, index) => ({
    slotId: item._id,
    questionId: question?._id,
    sequence: index + 1,
    optionOrder: question && !fixed ? optionOrder(version, question) : [],
    lineOrder: question && !fixed ? lineOrder(question) : [],
    marks: item.marks,
    gradingMode: isPool(item) ? question.gradingMode : item.gradingMode,
  }));
};

// The saved items of an attempt under their sections, ready to show: each with
// its title, instructions and marks. An exam without sections gives one group
// without a title.
const attemptSections = (version, attemptItems) => {
  const sectionOfSlot = new Map(
    version.items.map(({ _id, sectionId }) => [String(_id), String(sectionId)]),
  );
  const inOrder = [...attemptItems].sort((a, b) => a.sequence - b.sequence);
  if (!version.sections.length) {
    return [{ marks: allocatedMarks(version), items: inOrder }];
  }
  return version.sections.map(({ _id, title, instructions }) => ({
    sectionId: _id,
    title,
    instructions,
    marks: sectionMarks(version, _id),
    items: inOrder.filter(
      ({ slotId }) => sectionOfSlot.get(String(slotId)) === String(_id),
    ),
  }));
};

module.exports = {
  fixPools,
  loadQuestions,
  allocatedMarks,
  sectionMarks,
  allocationErrors,
  allocationWarnings,
  buildAttemptItems,
  attemptSections,
};
