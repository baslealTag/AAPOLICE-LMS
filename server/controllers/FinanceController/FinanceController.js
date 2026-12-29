const mongoose = require("mongoose");
const { StatusCodes } = require("http-status-codes");
const { FinanceError } = require("../../services/Finance/core");
const versions = require("../../services/Finance/versions");
const invoices = require("../../services/Finance/invoices");
const payments = require("../../services/Finance/payments");
const registration = require("../../services/Finance/registration");
const monthly = require("../../services/Finance/monthlyServices");
const costSharing = require("../../services/Finance/costSharing");
const policyChanges = require("../../services/Finance/policyChanges");
const certificates = require("../../services/Finance/certificates");
const sponsors = require("../../services/Finance/sponsors");
const records = require("../../services/Finance/records");

const handleError = (res, error) => {
  if (error instanceof FinanceError) {
    const { code, message, details } = error;
    return res.status(error.status).json({ code, message, details });
  }
  if (
    error instanceof mongoose.Error.ValidationError ||
    error instanceof mongoose.Error.CastError
  ) {
    return res
      .status(StatusCodes.BAD_REQUEST)
      .json({ code: "invalid_data", message: "Invalid data.", details: error.message });
  }
  if (error instanceof mongoose.Error.VersionError || error?.code === 11000) {
    return res.status(StatusCodes.CONFLICT).json({
      code: "changed_meanwhile",
      message: "The record already exists or was changed by someone else. Load it again.",
    });
  }
  console.error("Finance request failed:", error);
  return res
    .status(StatusCodes.INTERNAL_SERVER_ERROR)
    .json({ code: "unexpected", message: "An unexpected error occurred." });
};

// Decimal128 becomes text such as "3000.00", never a JavaScript number.
const plain = (value) => {
  if (value instanceof mongoose.Types.Decimal128) return value.toString();
  if (value instanceof mongoose.Document) return plain(value.toObject());
  if (Array.isArray(value)) return value.map(plain);
  if (value && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, plain(item)]));
  }
  return value;
};

// Runs one service call and sends its result as { data }.
const handle =
  (work, status = StatusCodes.OK) =>
  async (req, res) => {
    try {
      const result = await work(req.context, req);
      return res.status(status).json({ data: plain(result) });
    } catch (error) {
      return handleError(res, error);
    }
  };
const { CREATED } = StatusCodes;
const key = (req) => req.get("Idempotency-Key");

const versionHandlers = (service) => ({
  list: handle((ctx, req) => service.list(ctx, req.query)),
  get: handle((ctx, req) => service.get(ctx, req.params.id)),
  create: handle((ctx, req) => service.createDraft(ctx, req.body), CREATED),
  update: handle((ctx, req) => service.updateDraft(ctx, req.params.id, req.body)),
  publish: handle((ctx, req) => service.publish(ctx, req.params.id)),
  retire: handle((ctx, req) => service.retire(ctx, req.params.id, req.body)),
});

exports.policies = versionHandlers(versions.policies);
exports.feeSchedules = versionHandlers(versions.feeSchedules);

exports.listRecords = (name) => async (req, res) => {
  try {
    const { data, pagination } = await records.list(req.context, name, req.query);
    return res.json({ data: plain(data), pagination });
  } catch (error) {
    return handleError(res, error);
  }
};
exports.getRecord = (name) =>
  handle((ctx, req) => records.get(ctx, name, req.params.id));

exports.checkEligibility = handle((ctx, req) =>
  registration.checkEligibility(ctx, req.params.id),
);
exports.updateCharges = handle((ctx, req) =>
  registration.updateCharges(ctx, req.params.id),
);
// A refusal is a decision that was saved, not an error, but the caller must
// not take it for success.
exports.confirmRegistration = async (req, res) => {
  try {
    const result = await registration.confirm(req.context, req.params.id, req.body);
    if (result.confirmed) return res.json({ data: plain(result) });
    return res.status(StatusCodes.CONFLICT).json({
      code: "financially_blocked",
      message: result.check.messages.join(" "),
      details: plain({ ...result.check, invoiceId: result.invoiceId }),
    });
  } catch (error) {
    return handleError(res, error);
  }
};

exports.voidInvoice = handle((ctx, req) =>
  invoices.voidInvoice(ctx, req.params.id, req.body),
);
exports.recordPayment = handle(
  (ctx, req) => payments.recordPayment(ctx, req.body, key(req)),
  CREATED,
);
exports.confirmPayment = handle((ctx, req) =>
  payments.confirmPayment(ctx, req.params.id, req.body),
);
exports.reversePayment = handle((ctx, req) =>
  payments.reversePayment(ctx, req.params.id, req.body),
);

exports.allocatePayment = handle((ctx, req) =>
  payments.allocatePayment(ctx, req.params.id, req.body),
);

exports.createSponsor = handle(
  (ctx, req) => sponsors.createSponsor(ctx, req.body),
  CREATED,
);
exports.updateSponsor = handle((ctx, req) =>
  sponsors.updateSponsor(ctx, req.params.id, req.body),
);
exports.sponsorStatement = handle((ctx, req) => sponsors.statement(ctx, req.params.id));
exports.submitSponsorships = handle(
  (ctx, req) => sponsors.submitSponsorships(ctx, req.body, key(req)),
  CREATED,
);
exports.decideSponsorships = handle((ctx, req) =>
  sponsors.decideSponsorships(ctx, req.body),
);
exports.endSponsorship = handle((ctx, req) =>
  sponsors.endSponsorship(ctx, req.params.id, req.body),
);

exports.listPolicyChanges = handle((ctx, req) =>
  policyChanges.listChanges(ctx, req.params.id),
);
exports.submitPolicyChange = handle(
  (ctx, req) => policyChanges.submitChange(ctx, req.params.id, req.body),
  CREATED,
);
exports.decidePolicyChange = handle((ctx, req) =>
  policyChanges.decideChange(ctx, req.params.id, req.params.changeId, req.body),
);
exports.cancelPolicyChange = handle((ctx, req) =>
  policyChanges.cancelChange(ctx, req.params.id, req.params.changeId, req.body),
);

exports.submitAgreement = handle(
  (ctx, req) => costSharing.submitAgreement(ctx, req.body),
  CREATED,
);
exports.decideAgreement = handle((ctx, req) =>
  costSharing.decideAgreement(ctx, req.params.id, req.body),
);
exports.endStudy = handle((ctx, req) =>
  costSharing.endStudy(ctx, req.params.id, req.body),
);
exports.addEntry = handle(
  (ctx, req) => costSharing.addEntry(ctx, req.params.id, req.body, key(req)),
  CREATED,
);
exports.reverseEntry = handle((ctx, req) =>
  costSharing.reverseEntry(ctx, req.params.id, req.body),
);
exports.reverseCost = handle((ctx, req) =>
  costSharing.reverseCost(ctx, req.params.id, req.body),
);

exports.submitChoice = handle((ctx, req) => monthly.submitChoice(ctx, req.body), CREATED);
exports.decideChoice = handle((ctx, req) =>
  monthly.decideChoice(ctx, req.params.id, req.body),
);
exports.recordMonth = handle((ctx, req) => monthly.recordMonth(ctx, req.body));
exports.changeAllowance = (step) =>
  handle((ctx, req) => monthly.changeAllowance(ctx, req.params.id, step, req.body));

exports.checkTranscript = handle((ctx, req) =>
  certificates.checkTranscript(ctx, req.params.id, req.query),
);
exports.issueCertificate = async (req, res) => {
  try {
    const result = await certificates.issueCertificate(
      req.context,
      req.params.id,
      req.body,
    );
    if (result.issued) return res.json({ data: plain(result) });
    return res.status(StatusCodes.CONFLICT).json({
      code: "certificate_refused",
      message: "The certificate cannot be issued.",
      details: plain(result.decision),
    });
  } catch (error) {
    return handleError(res, error);
  }
};
