const mongoose = require("mongoose");

// Exact money. Amounts are BigInt cents inside the services and Decimal128 in
// MongoDB, so no amount ever passes through a floating-point number.

// "450", "450.5" and "450.50" are money; "450.555", "1e3" and 450.5 the
// JavaScript number are not. A number is allowed only when it is whole.
const toCents = (value) => {
  const text =
    typeof value === "number" && Number.isSafeInteger(value)
      ? String(value)
      : value instanceof mongoose.Types.Decimal128
        ? value.toString()
        : value;
  const match =
    typeof text === "string" && /^(-?)(\d{1,15})(?:\.(\d{1,2})0*)?$/.exec(text);
  if (!match) throw new TypeError(`Not an exact money amount: ${value}`);
  const cents = BigInt(match[2]) * 100n + BigInt((match[3] || "").padEnd(2, "0"));
  return match[1] ? -cents : cents;
};

const toText = (cents) => {
  const absolute = cents < 0n ? -cents : cents;
  const units = absolute / 100n;
  const rest = String(absolute % 100n).padStart(2, "0");
  return `${cents < 0n ? "-" : ""}${units}.${rest}`;
};

const toDecimal = (cents) => mongoose.Types.Decimal128.fromString(toText(cents));

// A percentage, credit count or quantity as a whole number of ten-thousandths.
const SCALE = 10000n;
const scaled = (number) => {
  const match = /^(\d+)(?:\.(\d{1,4}))?$/.exec(String(number));
  if (!match) throw new TypeError(`Not a supported quantity: ${number}`);
  return BigInt(match[1]) * SCALE + BigInt((match[2] || "").padEnd(4, "0"));
};

// Rounds half up. Only for amounts of 0 or more.
const divide = (amount, by) => (amount * 2n + by) / (by * 2n);

const times = (cents, quantity) => divide(cents * scaled(quantity), SCALE);
const percentOf = (cents, percent) =>
  divide(cents * scaled(percent), SCALE * 100n);

const sum = (amounts) => amounts.reduce((total, cents) => total + cents, 0n);
const least = (a, b) => (a < b ? a : b);

module.exports = {
  toCents,
  toText,
  toDecimal,
  times,
  percentOf,
  divide,
  sum,
  least,
};
