// Checks for assessments that students take fully or partly on paper.
// Plan: models/designs/PAPER_ASSESSMENTS.md

// The items a student answers on the answer sheet.
const paperItems = ({ deliveryMode, items }) => {
  if (deliveryMode === "paper") return [...items];
  if (deliveryMode !== "hybrid") return [];
  return items.filter((item) => item.deliveryMode === "paper");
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
  if (!version.items.length) errors.push("Add at least one item with marks.");
  if (version.shuffleItems === "yes" || version.shuffleOptions === "yes") {
    errors.push("Turn off mixing. Everyone gets the same printed paper.");
  }
  if (version.lateSubmission.allowed === "yes") {
    errors.push("Turn off late submission.");
  }
  return errors;
};

const hybridErrors = ({ items }) => {
  const modes = items.map(({ deliveryMode }) => deliveryMode);
  if (modes.some((mode) => !mode)) {
    return ["Choose online or paper for every item."];
  }
  if (!modes.includes("online") || !modes.includes("paper")) {
    return ["A hybrid assessment needs online items and items on paper."];
  }
  return [];
};

// What the teacher must fix before publishing a paper or hybrid assessment. An
// empty list means ready. Online assessments have nothing to check here.
const paperPublishErrors = (version) => {
  if (!["paper", "hybrid"].includes(version.deliveryMode)) return [];
  const errors =
    version.deliveryMode === "paper"
      ? fullPaperErrors(version)
      : hybridErrors(version);
  errors.push(...paperItemErrors(paperItems(version)));
  if (!version.timing.availableFrom) errors.push("Set the exam date and time.");
  return errors;
};

module.exports = { paperItems, paperPublishErrors };
