// The kinds of question the system can show and mark. QuestionModel.type
// accepts only these keys. Adding a kind here also needs the code that shows it
// and marks it (services/Assessment/questionMarking.js).
//
// responseShape: the form of the student's answer, and the field of
//   StudentAssessmentResponseModel that holds it.
//     option_ids: selectedOptionIds      boolean: booleanValue
//     blanks: blankValues                number: numericValue
//     matches: matchValues               line_order: orderedLineIds
//     text: textValue                    files: filePaths
//     text_and_files: textValue and filePaths      none: no answer
// answerKey: the field of QuestionModel.answerKey with the right answer. null: a
//   person marks it, helped by referenceAnswer and rubric.
// comparison: how the system compares the two. null: it does not.
//     one_option: the one right option   option_set: every right option
//     boolean: the same value            blanks: an accepted value in each blank
//     number: within the tolerance       pairs: the right item for each left item
//     neighbours: lines followed by the right next line
// gradingModes: the values QuestionModel.gradingMode may have for this kind.
// supportsPartialCredit: whether part of the marks can be given automatically
//   (QuestionModel.scoring.partialCredit). A person marking by hand always can.
const QUESTION_TYPES = {
  single_choice: {
    name: { en: "Single choice", am: "አንድ ምርጫ" },
    responseShape: "option_ids",
    answerKey: "correctOptionIds",
    comparison: "one_option",
    gradingModes: ["automatic"],
    supportsPartialCredit: false,
  },
  multiple_choice: {
    name: { en: "Multiple choice", am: "ብዙ ምርጫ" },
    responseShape: "option_ids",
    answerKey: "correctOptionIds",
    comparison: "option_set",
    gradingModes: ["automatic"],
    supportsPartialCredit: true,
  },
  true_false: {
    name: { en: "True or false", am: "እውነት ወይም ሐሰት" },
    responseShape: "boolean",
    answerKey: "correctBoolean",
    comparison: "boolean",
    gradingModes: ["automatic"],
    supportsPartialCredit: false,
  },
  // Automatic only when the answer key lists the accepted values.
  fill_blank: {
    name: { en: "Fill in the blank", am: "ክፍት ቦታ መሙላት" },
    responseShape: "blanks",
    answerKey: "blankAnswers",
    comparison: "blanks",
    gradingModes: ["automatic", "manual"],
    supportsPartialCredit: true,
  },
  // The student types only the number; configuration.unit is shown beside it.
  numerical: {
    name: { en: "Numerical answer", am: "የቁጥር መልስ" },
    responseShape: "number",
    answerKey: "numericalAnswer",
    comparison: "number",
    gradingModes: ["automatic"],
    supportsPartialCredit: false,
  },
  // Pick one of matchingRight[] for each of matchingLeft[].
  matching: {
    name: { en: "Matching", am: "ማዛመድ" },
    responseShape: "matches",
    answerKey: "correctPairs",
    comparison: "pairs",
    gradingModes: ["automatic"],
    supportsPartialCredit: true,
  },
  // Move lines[] into the right order.
  ordering: {
    name: { en: "Ordering", am: "በቅደም ተከተል ማስተካከል" },
    responseShape: "line_order",
    answerKey: "acceptedOrders",
    comparison: "neighbours",
    gradingModes: ["automatic"],
    supportsPartialCredit: true,
  },
  // Read numbered lines[], then pick an option such as 2, 4, 1, 3.
  ordering_choice: {
    name: { en: "Choose the right order", am: "ትክክለኛውን ቅደም ተከተል መምረጥ" },
    responseShape: "option_ids",
    answerKey: "correctOptionIds",
    comparison: "one_option",
    gradingModes: ["automatic"],
    supportsPartialCredit: false,
  },
  short_answer: {
    name: { en: "Short answer", am: "አጭር መልስ" },
    responseShape: "text",
    answerKey: null,
    comparison: null,
    gradingModes: ["manual"],
    supportsPartialCredit: false,
  },
  essay: {
    name: { en: "Essay", am: "ድርሰት" },
    responseShape: "text",
    answerKey: null,
    comparison: null,
    gradingModes: ["manual"],
    supportsPartialCredit: false,
  },
  // The upload limits are in QuestionModel.configuration.
  file_submission: {
    name: { en: "File submission", am: "ፋይል ማስገባት" },
    responseShape: "files",
    answerKey: null,
    comparison: null,
    gradingModes: ["manual"],
    supportsPartialCredit: false,
  },
  // A worked solution, typed or uploaded as files.
  workout: {
    name: { en: "Workout", am: "ሠርቶ ማሳየት" },
    responseShape: "text_and_files",
    answerKey: null,
    comparison: null,
    gradingModes: ["manual"],
    supportsPartialCredit: false,
  },
  // Instructions shown between questions: no answer and no marks.
  description: {
    name: { en: "Instructions", am: "መመሪያ" },
    responseShape: "none",
    answerKey: null,
    comparison: null,
    gradingModes: [],
    supportsPartialCredit: false,
  },
};

module.exports = { QUESTION_TYPES };
