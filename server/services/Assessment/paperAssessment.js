// Checks for assessments that students take fully or partly on paper.
// Plan: models/designs/PAPER_ASSESSMENTS.md
//
// Load the version with .populate("sections.items.questionId"). Without it, a
// question that only shows instructions looks like a question without marks.

const { versionItems } = require("./versionItems");

const isInstructions = ({ questionId }) => questionId?.type === "description";

// The items a student answers on the answer sheet.
const paperItems = (version) => {
  const { deliveryMode } = version;
  const answered = versionItems(version).filter(
    (item) => !isInstructions(item),
  );
  if (deliveryMode === "paper") return answered;
  if (deliveryMode !== "hybrid") return [];
  return answered.filter(({ answerMethod }) => answerMethod === "paper");
};

const paperItemErrors = (items) => {
  const errors = [];
  if (items.some(({ kind }) => kind === "pool")) {
    errors.push("Items on paper cannot use random questions.");
  }
  if (items.some(({ gradingMode }) => gradingMode !== "manual")) {
    errors.push("Set every item on paper to manual marking.");
  }
  if (!items.every(({ marks }) => marks > 0)) {
    errors.push("Give every item on paper more than 0 marks.");
  }
  return errors;
};

const fullPaperErrors = (version) => {
  const errors = [];
  if (!paperItems(version).length) {
    errors.push("Add at least one item with marks.");
  }
  if (version.shuffleItems === "yes" || version.shuffleOptions === "yes") {
    errors.push("Turn off mixing. Everyone gets the same printed paper.");
  }
  return errors;
};

const hybridErrors = (version) => {
  const errors = [];
  const methods = versionItems(version)
    .filter((item) => !isInstructions(item))
    .map(({ answerMethod }) => answerMethod);
  if (methods.some((method) => !method)) {
    errors.push("Choose system or paper for every item.");
  } else if (!methods.includes("system") || !methods.includes("paper")) {
    errors.push(
      "A hybrid assessment needs items on screen and items on paper.",
    );
  }
  // The student may still be writing on paper after submitting on screen.
  if (version.visibility.correctAnswers === "after_submission") {
    errors.push("Show correct answers only after marking or at a set date.");
  }
  return errors;
};

// What the teacher must fix about paper before publishing. An empty list means
// ready.
const paperPublishErrors = (version) => {
  if (version.deliveryMode === "online") {
    return versionItems(version).some(
      ({ answerMethod }) => answerMethod === "paper",
    )
      ? ["An item is answered on paper. Choose hybrid for this assessment."]
      : [];
  }
  const errors =
    version.deliveryMode === "paper"
      ? fullPaperErrors(version)
      : hybridErrors(version);
  errors.push(...paperItemErrors(paperItems(version)));
  // A late penalty would also cut the marks earned on paper.
  if (version.lateSubmission.allowed === "yes") {
    errors.push("Turn off late submission.");
  }
  // One printed paper is one attempt. A makeup exam uses the student's own
  // assignment overrides.
  if (version.attempts.maximumAttempts > 1) {
    errors.push("Allow only one attempt.");
  }
  if (!version.timing.availableFrom) errors.push("Set the exam date and time.");
  return errors;
};

module.exports = { paperItems, paperPublishErrors };
