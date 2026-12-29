// Mongoose validator for Decimal128 money that may be 0 but not below. Mongoose
// ignores `min` on Decimal128, so use this instead. An empty value is allowed.
const notNegative = {
  validator: (value) => {
    if (value == null) return true;
    const number = Number(value.toString());
    return Number.isFinite(number) && number >= 0;
  },
  message: "{PATH} must be 0 or more",
};

module.exports = { notNegative };
