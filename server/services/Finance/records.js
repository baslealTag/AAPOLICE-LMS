const models = require("../../models");
const { readId, loadOwned } = require("./core");

// Read-only lists for the finance screens. Every query is tenant-scoped.
const LISTS = {
  invoices: ["StudentInvoiceModel", ["studentId", "enrollmentId", "academicTermId", "sponsorId"]],
  payments: ["PaymentModel", ["studentId", "sponsorId", "costSharingAccountId"]],
  ledger: [
    "StudentAccountTransactionModel",
    ["studentId", "costSharingAccountId", "sponsorId"],
  ],
  "policy-changes": [
    "FinancialPolicyChangeRequestModel",
    ["studentId", "enrollmentId", "academicTermId"],
  ],
  "cost-sharing-accounts": ["StudentCostSharingAccountModel", ["studentId", "enrollmentId"]],
  "service-choices": ["StudentServiceChoiceModel", ["studentId", "enrollmentId"]],
  "service-costs": [
    "StudentServiceCostModel",
    ["studentId", "enrollmentId", "academicTermId", "costSharingAccountId"],
  ],
  allowances: ["StudentAllowancePaymentModel", ["studentId", "enrollmentId"]],
  sponsors: ["SponsorModel", []],
  sponsorships: ["StudentSponsorshipModel", ["sponsorId", "studentId", "enrollmentId"]],
  "certificate-decisions": [
    "CertificateDecisionModel",
    ["studentId", "graduationApplicationId"],
  ],
};

const list = async (ctx, name, query) => {
  const [modelName, idFields] = LISTS[name];
  const filter = { tenantId: ctx.tenantId };
  for (const field of idFields) {
    if (query[field] !== undefined) filter[field] = readId(query[field], field);
  }
  if (typeof query.status === "string") filter.status = query.status;
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit, 10) || 20));
  const [data, total] = await Promise.all([
    models[modelName]
      .find(filter)
      .sort({ _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    models[modelName].countDocuments(filter),
  ]);
  return { data, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
};

const get = (ctx, name, id) => loadOwned(ctx, LISTS[name][0], id);

module.exports = { names: Object.keys(LISTS), list, get };
