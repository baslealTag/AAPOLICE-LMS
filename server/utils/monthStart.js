// Mongoose validator for a date that names a whole month: its first day at
// 00:00 UTC. An empty value is allowed.
const isMonthStart = (value) =>
  value.getUTCDate() === 1 && value.getTime() % 86400000 === 0;

const monthStart = {
  validator: (value) => value == null || isMonthStart(value),
  message: "{PATH} must be the first day of a month",
};

module.exports = { monthStart, isMonthStart };
