// The kinds of question the system can show and mark. QuestionModel.type
// accepts only these keys. Adding a kind here also needs the code that shows it
// and marks it.
//
// responseShape: which form the student's answer takes.
//   option_ids, boolean, blanks, matches, line_order, text, text_and_files
//   or none
// gradingModes: the values QuestionModel.gradingMode may have for this kind.
// supportsPartialCredit: whether part of the marks can be given automatically
//   (QuestionModel.scoring.partialCredit). A person marking by hand always can.
const QUESTION_TYPES = {
  single_choice: {
    name: { en: "Single choice", am: "አንድ ምርጫ" },
    responseShape: "option_ids",
    gradingModes: ["automatic"],
    supportsPartialCredit: false,
  },
  multiple_choice: {
    name: { en: "Multiple choice", am: "ብዙ ምርጫ" },
    responseShape: "option_ids",
    gradingModes: ["automatic"],
    supportsPartialCredit: true,
  },
  true_false: {
    name: { en: "True or false", am: "እውነት ወይም ሐሰት" },
    responseShape: "boolean",
    gradingModes: ["automatic"],
    supportsPartialCredit: false,
  },
  // Automatic only when the answer key lists the accepted values.
  fill_blank: {
    name: { en: "Fill in the blank", am: "ክፍት ቦታ መሙላት" },
    responseShape: "blanks",
    gradingModes: ["automatic", "manual"],
    supportsPartialCredit: true,
  },
  // Pick one of options[] for each of prompts[].
  matching: {
    name: { en: "Matching", am: "ማዛመድ" },
    responseShape: "matches",
    gradingModes: ["automatic"],
    supportsPartialCredit: true,
  },
  // Move lines[] into the right order.
  ordering: {
    name: { en: "Ordering", am: "በቅደም ተከተል ማስተካከል" },
    responseShape: "line_order",
    gradingModes: ["automatic"],
    supportsPartialCredit: true,
  },
  // Read numbered lines[], then pick an option such as 2, 4, 1, 3.
  ordering_choice: {
    name: { en: "Choose the right order", am: "ትክክለኛውን ቅደም ተከተል መምረጥ" },
    responseShape: "option_ids",
    gradingModes: ["automatic"],
    supportsPartialCredit: false,
  },
  short_answer: {
    name: { en: "Short answer", am: "አጭር መልስ" },
    responseShape: "text",
    gradingModes: ["manual"],
    supportsPartialCredit: false,
  },
  essay: {
    name: { en: "Essay", am: "ድርሰት" },
    responseShape: "text",
    gradingModes: ["manual"],
    supportsPartialCredit: false,
  },
  // A worked solution, typed or uploaded as files.
  workout: {
    name: { en: "Workout", am: "ሠርቶ ማሳየት" },
    responseShape: "text_and_files",
    gradingModes: ["manual"],
    supportsPartialCredit: false,
  },
  // Instructions shown between questions: no answer and no marks.
  description: {
    name: { en: "Instructions", am: "መመሪያ" },
    responseShape: "none",
    gradingModes: [],
    supportsPartialCredit: false,
  },
};

module.exports = { QUESTION_TYPES };
