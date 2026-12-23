// Mongoose validator for a whole number. An empty value is allowed: a cleared
// form field arrives as "" and becomes null.
const wholeNumber = {
  validator: (value) => value == null || Number.isInteger(value),
  message: "{PATH} must be a whole number",
};

module.exports = { wholeNumber };
