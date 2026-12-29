const mongoose = require("mongoose");
const models = require("../../models");
const { toCents } = require("../../utils/money");

// Shared by the finance services. `ctx` is { tenantId, userId, permissions }
// and always comes from the signed-in session, never from a request body.

class FinanceError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = "FinanceError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}
const invalid = (code, message, details) =>
  new FinanceError(400, code, message, details);
const conflict = (code, message, details) =>
  new FinanceError(409, code, message, details);
const notFound = (what) => new FinanceError(404, "not_found", `${what} not found.`);

// Request values are checked as plain text first, so an object such as
// { "$ne": null } can never reach a query.
const isId = (value) =>
  value instanceof mongoose.Types.ObjectId ||
  (typeof value === "string" && /^[a-f\d]{24}$/i.test(value));
const readId = (value, field) => {
  if (!isId(value)) throw invalid("invalid_id", `${field} must be an id.`);
  return new mongoose.Types.ObjectId(value);
};
const readText = (value, field) => {
  if (typeof value !== "string" || !value.trim()) {
    throw invalid("missing_value", `${field} is required.`);
  }
  return value.trim();
};
const readChoice = (value, allowed, field) => {
  if (!allowed.includes(value)) {
    throw invalid("invalid_value", `${field} must be one of: ${allowed.join(", ")}.`);
  }
  return value;
};
const readDate = (value, field) => {
  const date =
    value instanceof Date || typeof value === "string" ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) {
    throw invalid("invalid_date", `${field} must be a date.`);
  }
  return date;
};
// A positive amount. Requests send it as text, such as "3000.00".
const readAmount = (value, field = "amount") => {
  let cents;
  try {
    cents = toCents(value);
  } catch {
    throw invalid("invalid_amount", `${field} must be text such as "3000.00".`);
  }
  if (cents <= 0n) throw invalid("invalid_amount", `${field} must be above 0.`);
  return cents;
};
const pick = (body, fields) =>
  Object.fromEntries(
    fields
      .filter((field) => Object.hasOwn(body || {}, field))
      .map((field) => [field, body[field]]),
  );

// Another tenant's record is reported exactly like a missing one.
const loadOwned = async (ctx, modelName, id, session, select) => {
  const query = models[modelName]
    .findOne({ _id: readId(id, "id"), tenantId: ctx.tenantId })
    .session(session || null);
  if (select) query.select(select);
  const record = await query;
  if (!record) throw notFound(modelName.replace(/Model$/, ""));
  return record;
};

// Runs related changes together. MongoDB retries write conflicts by itself.
// Models outside a replica set cannot do this and fail here, on purpose.
const inTransaction = async (work) => {
  let result;
  await mongoose.connection.transaction(
    async (session) => {
      result = await work(session);
    },
    {
      readConcern: { level: "snapshot" },
      writeConcern: { w: "majority" },
      readPreference: "primary",
    },
  );
  return result;
};

// Every service that reads or changes a student's money starts with this. Two
// of them for one student then conflict, and MongoDB runs the second one again.
const lockStudent = async (ctx, studentId, session) => {
  const student = await models.StudentModel.findOneAndUpdate(
    { _id: studentId, tenantId: ctx.tenantId },
    { $inc: { financialRevision: 1 } },
    { new: true, session },
  );
  if (!student) throw notFound("Student");
  return student;
};

const audit = (ctx, session, entry) =>
  models.AuditLogModel.create(
    [
      {
        scope: "tenant",
        tenantId: ctx.tenantId,
        actorId: ctx.userId,
        createdBy: ctx.userId,
        portal: "staff",
        module: "finance",
        action: entry.action,
        entityType: entry.entityType,
        entityId: String(entry.entityId),
        outcome: entry.outcome || "success",
        reason: entry.reason,
        details: JSON.stringify(entry.details || {}),
      },
    ],
    { session },
  );

// The readable number printed on a record, such as INV-2026-1F09A3C27B4D.
const numberFor = (prefix, id, date = new Date()) =>
  `${prefix}-${date.getUTCFullYear()}-${String(id).slice(-12).toUpperCase()}`;

const sameId = (a, b) => Boolean(a && b) && String(a) === String(b);

module.exports = {
  FinanceError,
  invalid,
  conflict,
  notFound,
  readId,
  readText,
  readChoice,
  readDate,
  readAmount,
  pick,
  loadOwned,
  inTransaction,
  lockStudent,
  audit,
  numberFor,
  sameId,
};
