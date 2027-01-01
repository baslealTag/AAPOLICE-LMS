const { test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const models = require("../models");
const { RECORD_NUMBER_TYPES } = require("../utils/recordNumberTypes");

const Format = models.RecordNumberFormatModel;
const Counter = models.RecordNumberCounterModel;
const newId = () => new mongoose.Types.ObjectId();

const format = (values = {}) =>
  new Format({
    tenantId: newId(),
    numberType: "disciplinary_case",
    prefix: "DIS",
    ...values,
  });
const counter = (values = {}) =>
  new Counter({
    tenantId: newId(),
    numberType: "disciplinary_case",
    period: "2026",
    ...values,
  });
const hasUnique = (Model, keys) =>
  Model.schema
    .indexes()
    .some(
      ([index, options]) =>
        options.unique && JSON.stringify(index) === JSON.stringify(keys),
    );

test("every number type names a real text field and has its own valid prefix", async () => {
  const types = Object.entries(RECORD_NUMBER_TYPES);
  for (const [numberType, { model, field, prefix }] of types) {
    assert.equal(models[model]?.schema.path(field)?.instance, "String", numberType);
    await format({ numberType, prefix }).validate();
  }
  assert.equal(new Set(types.map(([, type]) => type.prefix)).size, types.length);
});

test("every unique system-given number in the catalog has a number type", () => {
  // Student and national ID numbers come from outside.
  const outside = ["StudentIdentifierModel", "PersonModel"];
  const covered = new Set(
    Object.values(RECORD_NUMBER_TYPES).map(({ model, field }) => `${model}.${field}`),
  );
  for (const [modelName, model] of Object.entries(models)) {
    if (outside.includes(modelName)) continue;
    for (const [keys, options] of model.schema.indexes()) {
      const field = Object.keys(keys).find((key) => key.endsWith("Number"));
      if (!options.unique || !field || field === "attemptNumber") continue;
      if (model.schema.path(field).instance !== "String") continue;
      assert.ok(covered.has(`${modelName}.${field}`), `${modelName}.${field}`);
    }
  }
});

test("a format needs a tenant, a known type and a prefix", async () => {
  for (const field of ["tenantId", "numberType", "prefix"]) {
    await assert.rejects(format({ [field]: undefined }).validate(), new RegExp(field));
  }
  await assert.rejects(format({ numberType: "student" }).validate(), /numberType/);
});

test("a format starts with the Gregorian year and four digits", () => {
  const record = format();
  assert.equal(record.year, "gregorian");
  assert.equal(record.digits, 4);
});

test("a prefix is upper case and leaves the dash before the number to the system", async () => {
  assert.equal(format({ prefix: " dis " }).prefix, "DIS");
  await format({ prefix: "AASTU-TR" }).validate();
  for (const prefix of ["DIS-", "-DIS", "DIS 1", "DIS-2026", "2026", "ዲስ", "A".repeat(21)]) {
    await assert.rejects(format({ prefix }).validate(), /prefix/, prefix);
  }
});

test("digits is a whole number from 3 to 10", async () => {
  for (const digits of [3, 10]) await format({ digits }).validate();
  for (const digits of [2, 11, 4.5]) {
    await assert.rejects(format({ digits }).validate(), /digits/, String(digits));
  }
});

test("a tenant has one format per type and no shared prefix", () => {
  assert.ok(hasUnique(Format, { tenantId: 1, numberType: 1 }));
  assert.ok(hasUnique(Format, { tenantId: 1, prefix: 1 }));
});

test("a counter is unique per tenant, type and period, and starts at 0", async () => {
  assert.ok(hasUnique(Counter, { tenantId: 1, numberType: 1, period: 1 }));
  assert.equal(counter().lastNumber, 0);
  for (const period of ["2026", "all"]) await counter({ period }).validate();
  for (const period of [undefined, "26", "2026/27"]) {
    await assert.rejects(counter({ period }).validate(), /period/, String(period));
  }
  for (const lastNumber of [-1, 1.5]) {
    await assert.rejects(counter({ lastNumber }).validate(), /lastNumber/);
  }
  await assert.rejects(counter({ numberType: "student" }).validate(), /numberType/);
});
