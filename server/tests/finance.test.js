const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const net = require("node:net");
const { spawn } = require("node:child_process");
const express = require("express");
const mongoose = require("mongoose");
const models = require("../models");
const money = require("../utils/money");
const financeRoutes = require("../routes/financeRoutes");
const { seedFinancePermissions } = require("../scripts/seedFinancePermissions");

// The finance API against a real MongoDB replica set, because transactions
// need one. LIMS_TEST_MONGOD names the mongod program, as in model-design.

let mongo;
let directory;
let server;
let base;
let signedIn; // Stands in for the sign-in middleware.

const newId = () => new mongoose.Types.ObjectId();
const name = (en) => ({ en, am: en });
const day = (text) => new Date(`${text}T00:00:00.000Z`);
const text = (value) => money.toText(money.toCents(String(value)));

before(
  async () => {
    directory = fs.mkdtempSync(path.join(os.tmpdir(), "lims-finance-tests-"));
    const socket = net.createServer();
    await new Promise((resolve) => socket.listen(0, "127.0.0.1", resolve));
    const { port } = socket.address();
    await new Promise((resolve) => socket.close(resolve));
    mongo = spawn(
      process.env.LIMS_TEST_MONGOD || "mongod",
      ["--dbpath", directory, "--bind_ip", "127.0.0.1", "--port", String(port), "--replSet", "finance"],
      { stdio: "ignore" },
    );
    const failed = new Promise((_, reject) => mongo.once("error", reject));
    const direct = await Promise.race([
      mongoose
        .createConnection(`mongodb://127.0.0.1:${port}/?directConnection=true`, {
          serverSelectionTimeoutMS: 20000,
        })
        .asPromise(),
      failed,
    ]);
    await direct.db.admin().command({
      replSetInitiate: { _id: "finance", members: [{ _id: 0, host: `127.0.0.1:${port}` }] },
    });
    await direct.close();
    await mongoose.connect(`mongodb://127.0.0.1:${port}/finance_test?replicaSet=finance`, {
      autoIndex: false,
    });
    await Promise.all(Object.values(models).map((model) => model.createIndexes()));
    await seedFinancePermissions(newId());

    const app = express();
    app.use(express.json());
    app.use((req, _res, next) => {
      req.user = signedIn;
      next();
    });
    app.use("/api/finance", financeRoutes);
    server = app.listen(0, "127.0.0.1");
    await new Promise((resolve) => server.once("listening", resolve));
    base = `http://127.0.0.1:${server.address().port}/api/finance`;
  },
  { timeout: 60000 },
);

after(async () => {
  server?.closeAllConnections();
  server?.close();
  await mongoose.disconnect();
  if (mongo?.pid && mongo.exitCode === null) {
    const exited = new Promise((resolve) => mongo.once("exit", resolve));
    mongo.kill();
    await exited;
  }
  if (directory) fs.rmSync(directory, { recursive: true, force: true, maxRetries: 5 });
});

const call = async (method, url, body, { as, key } = {}) => {
  signedIn = as;
  const response = await fetch(base + url, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(key ? { "Idempotency-Key": key } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: response.status, ...(await response.json()) };
};
// Calls that must succeed.
const ok = async (...args) => {
  const result = await call(...args);
  assert.ok(result.status < 300, JSON.stringify(result));
  return result.data;
};

const all = async () => (await models.PermissionModel.find()).map((p) => p._id);

const addStaff = async (tenantId, permissions) => {
  const userId = newId();
  const [membership] = await models.TenantMembershipModel.create([{ tenantId, userId }]);
  const group = await models.GroupModel.create({
    tenantId,
    name: name("Finance"),
    lstOfPrms: permissions,
    createdBy: userId,
  });
  await models.StaffAccessModel.create({
    tenantId,
    membershipId: membership._id,
    group: [group._id],
  });
  return { id: String(userId), tenantId: String(tenantId) };
};

const FEES = [
  { name: name("Tuition"), category: "tuition", chargeBasis: "per_credit", amount: "1000.00" },
  { name: name("Registration"), category: "registration", chargeBasis: "per_term", amount: "200.00" },
  { name: name("Meals"), category: "meal", chargeBasis: "per_month", amount: "1500.00" },
  { name: name("Meal cash"), category: "meal_allowance", chargeBasis: "per_month", amount: "1500.00" },
  { name: name("Dormitory"), category: "housing", chargeBasis: "per_month", amount: "300.00" },
];
const PRIVATE = {
  registrationRules: { priorBalance: "previous_terms", currentTermPayment: "not_required" },
};
const GOVERNMENT = {
  chargeRules: [
    { category: "tuition", treatment: "cost_sharing", studentSharePercent: 15 },
    { category: "registration", treatment: "government_funded" },
    { category: "meal", treatment: "cost_sharing" },
    { category: "housing", treatment: "cost_sharing" },
  ],
  serviceRules: {
    mealAllowance: "yes",
    mealAllowanceRecoverable: "yes",
    partialMonth: "full_month",
  },
  registrationRules: { sponsorship: "approved_agreement", priorBalance: "ignore" },
  certificateRules: { payableDebt: "block", costSharingDebt: "temporary_certificate" },
};

// One institution with a published policy and price list, and past terms.
const institution = async (policy, fee = {}) => {
  const tenantId = newId();
  const as = await addStaff(tenantId, await all());
  const common = { validFrom: "2025-01-01" };
  const feeSchedule = await ok(
    "POST",
    "/fee-schedules",
    { code: "prices", name: name("Prices"), items: FEES, ...common, ...fee },
    { as },
  );
  await ok("POST", `/fee-schedules/${feeSchedule._id}/publish`, {}, { as });
  const draft = await ok(
    "POST",
    "/policies",
    { code: "rules", name: name("Rules"), legalBasis: "Senate decision 1", ...common, ...policy },
    { as },
  );
  const published = await ok("POST", `/policies/${draft._id}/publish`, {}, { as });
  const terms = await models.AcademicTermModel.create(
    ["2025-09-01/2026-01-01", "2026-02-01/2026-07-01"].map((range, index) => {
      const [startDate, endDate] = range.split("/").map(day);
      return {
        tenantId,
        academicYearId: newId(),
        code: `t${index + 1}`,
        name: name(`Term ${index + 1}`),
        startDate,
        endDate,
      };
    }),
  );
  return { tenantId, as, terms, feeSchedule, policy: published };
};

const addStudent = async ({ tenantId }) => {
  const student = await models.StudentModel.create({ tenantId, personId: newId() });
  const enrollment = await models.StudentProgramEnrollmentModel.create({
    tenantId,
    studentId: student._id,
    enrollmentNumber: String(student._id),
    programId: newId(),
    status: "active",
  });
  return { student, enrollment };
};

// An approved registration with one course of the given credits.
const register = async ({ tenantId }, { student, enrollment }, term, credits = 10) => {
  const registration = await models.StudentTermRegistrationModel.create({
    tenantId,
    studentId: student._id,
    enrollmentId: enrollment._id,
    academicTermId: term._id,
    status: "approved",
  });
  await addCourse({ tenantId }, { student, enrollment }, registration, credits);
  return registration;
};
const addCourse = ({ tenantId }, { student, enrollment }, registration, credits) =>
  models.StudentCourseRegistrationModel.create({
    tenantId,
    studentId: student._id,
    courseOfferingId: newId(),
    courseId: newId(),
    academicTermId: registration.academicTermId,
    creditApplications: [
      { enrollmentId: enrollment._id, termRegistrationId: registration._id, credits },
    ],
  });

let reference = 0;
const pay = async (as, body) => {
  reference += 1;
  const payment = await ok(
    "POST",
    "/payments",
    {
      method: "mobile_money",
      provider: "telebirr",
      providerReference: `REF${reference}`,
      paidAt: "2026-02-02",
      ...body,
    },
    { as, key: `pay-${reference}` },
  );
  return ok("POST", `/payments/${payment._id}/confirm`, {}, { as });
};

const approveAgreement = async (as, enrollment) => {
  const account = await ok(
    "POST",
    "/cost-sharing-accounts",
    { enrollmentId: enrollment._id, signedAt: "2025-09-01", documentPath: "agreements/1.pdf" },
    { as },
  );
  return ok(
    "POST",
    `/cost-sharing-accounts/${account._id}/agreement-decision`,
    { decision: "approved" },
    { as },
  );
};
const accountOf = (enrollment) =>
  models.StudentCostSharingAccountModel.findOne({ enrollmentId: enrollment._id });

// The proof: the ledger adds up, line by line, to each balance.
const checkLedger = async (studentId) => {
  const lines = await models.StudentAccountTransactionModel.find({ studentId }).sort({
    sequence: 1,
  });
  const balances = new Map();
  lines.forEach((line, index) => {
    assert.equal(line.sequence, index + 1);
    const account = String(line.costSharingAccountId || line.sponsorId);
    const amount = money.toCents(line.amount) * (line.direction === "debit" ? 1n : -1n);
    balances.set(account, (balances.get(account) || 0n) + amount);
    assert.equal(money.toCents(line.balanceAfter), balances.get(account));
  });
  const invoices = await models.StudentInvoiceModel.find({
    studentId,
    sponsorId: null,
    status: { $ne: "voided" },
  });
  const payments = await models.PaymentModel.find({ studentId, status: "confirmed" });
  const owed = money.sum(invoices.map((i) => money.toCents(i.totals.balance)));
  const credit = money.sum(payments.map((p) => money.toCents(p.unallocatedAmount)));
  assert.equal(balances.get("null") || 0n, owed - credit);
  const billed = await models.StudentInvoiceModel.find({
    studentId,
    sponsorId: { $ne: null },
    status: { $ne: "voided" },
  });
  for (const sponsorId of new Set(billed.map((invoice) => String(invoice.sponsorId)))) {
    const own = billed.filter((invoice) => String(invoice.sponsorId) === sponsorId);
    assert.equal(
      balances.get(sponsorId),
      money.sum(own.map((invoice) => money.toCents(invoice.totals.balance))),
    );
  }
  for (const account of await models.StudentCostSharingAccountModel.find({ studentId })) {
    assert.equal(money.toCents(account.totals.balance), balances.get(String(account._id)) || 0n);
  }
  return lines;
};

const confirm = (as, registration, body = {}) =>
  call("POST", `/term-registrations/${registration._id}/confirm`, body, { as });

const graduate = ({ tenantId }, { student, enrollment }, values = {}) =>
  models.GraduationApplicationModel.create({
    tenantId,
    studentId: student._id,
    enrollmentId: enrollment._id,
    certificateName: name("Hana Tesfaye"),
    audit: { outcome: "eligible" },
    status: "approved",
    ...values,
  });
const certificate = (as, application, certificateType) =>
  call(
    "POST",
    `/graduation-applications/${application._id}/certificates`,
    { certificateType },
    { as },
  );

test("money is exact", () => {
  assert.equal(money.toText(money.toCents("0.10") + money.toCents("0.20")), "0.30");
  assert.equal(money.toText(money.times(money.toCents("450.55"), 1.5)), "675.83");
  assert.equal(money.toText(money.percentOf(money.toCents("0.05"), 50)), "0.03");
  assert.equal(money.toText(money.toCents("-0.50")), "-0.50");
  for (const bad of ["1.005", 1.5, "1e3", "", null, "NaN", { $gt: 0 }]) {
    assert.throws(() => money.toCents(bad), TypeError);
  }
});

test("1. an unpaid earlier term blocks the next enrollment", async () => {
  const uni = await institution(PRIVATE);
  const { as, terms } = uni;
  const who = await addStudent(uni);
  const first = await register(uni, who, terms[0]);
  assert.equal((await confirm(as, first)).status, 200);
  const invoice = await models.StudentInvoiceModel.findOne({ studentId: who.student._id });
  assert.equal(text(invoice.totals.total), "10200.00");
  assert.equal(String(invoice.financialPolicyVersionId), uni.policy._id);
  assert.equal(String(invoice.feeScheduleVersionId), uni.feeSchedule._id);
  assert.ok(invoice.dueAt > new Date(), "blocks even though it is not overdue");

  const second = await register(uni, who, terms[1]);
  const blocked = await confirm(as, second);
  assert.equal(blocked.status, 409);
  assert.equal(blocked.code, "financially_blocked");
  assert.deepEqual(blocked.details.reasons, ["prior_balance"]);
  assert.match(blocked.message, /earlier term/);
  let saved = await models.StudentTermRegistrationModel.findById(second._id);
  assert.equal(saved.status, "approved");
  assert.equal(saved.financialCheck.outcome, "blocked");
  assert.equal(text(saved.financialCheck.priorBalance), "10200.00");
  assert.equal(String(saved.financialCheck.financialPolicyVersionId), uni.policy._id);
  assert.equal(await models.StudentInvoiceModel.countDocuments({ studentId: who.student._id }), 1);

  // The policy allows no waiver, so staff cannot pass the block either.
  assert.equal((await confirm(as, second, { waiverReason: "Asked" })).code, "waiver_not_allowed");

  // Part of the money is not enough; a payment that is not confirmed is none.
  await pay(as, { studentId: who.student._id, amount: "10199.99" });
  assert.equal((await confirm(as, second)).status, 409);
  await pay(as, { studentId: who.student._id, amount: "0.01" });
  assert.equal((await confirm(as, second)).status, 200);
  saved = await models.StudentTermRegistrationModel.findById(second._id);
  assert.equal(saved.status, "registered");
  assert.equal(saved.registeredCredits, 10);
  await checkLedger(who.student._id);
});

test("1b. a policy may allow a waiver by authorized staff", async () => {
  const uni = await institution({
    registrationRules: { priorBalance: "previous_terms", waiverAllowed: "yes" },
  });
  const who = await addStudent(uni);
  await confirm(uni.as, await register(uni, who, uni.terms[0]));
  const second = await register(uni, who, uni.terms[1]);
  const limited = (await models.PermissionModel.find({ code_name: "confirm_term_registrations" }))
    .map((p) => p._id);
  const clerk = await addStaff(uni.tenantId, limited);
  assert.equal((await confirm(clerk, second, { waiverReason: "Asked" })).status, 403);
  assert.equal((await confirm(clerk, second)).status, 409);
  const waived = await confirm(uni.as, second, { waiverReason: "Dean letter 12" });
  assert.equal(waived.data.check.outcome, "waived");
  const saved = await models.StudentTermRegistrationModel.findById(second._id);
  assert.equal(saved.financialCheck.waiverReason, "Dean letter 12");
  assert.equal(String(saved.financialCheck.waivedBy), uni.as.id);

  // An office's hold is not money and cannot be waived here.
  const third = await addStudent(uni);
  const registration = await register(uni, third, uni.terms[0]);
  await models.StudentHoldModel.create({
    tenantId: uni.tenantId,
    studentId: third.student._id,
    holdType: "library",
    blockedServices: ["term_registration"],
  });
  const held = await confirm(uni.as, registration, { waiverReason: "Please" });
  assert.deepEqual(held.details.reasons, ["active_hold"]);
});

test("2. paying the required part of the term confirms enrollment", async () => {
  const uni = await institution(
    { registrationRules: { currentTermPayment: "first_installment" } },
    {
      installmentPlan: [
        { sequence: 1, percent: 33.33, dueDaysAfterIssue: 0 },
        { sequence: 2, percent: 66.67, dueDaysAfterIssue: 60 },
      ],
    },
  );
  const { as } = uni;
  const who = await addStudent(uni);
  const registration = await register(uni, who, uni.terms[0]);
  const url = `/term-registrations/${registration._id}`;
  assert.deepEqual((await ok("GET", `${url}/eligibility`, null, { as })).reasons, ["not_invoiced"]);

  const blocked = await confirm(as, registration);
  assert.deepEqual(blocked.details.reasons, ["current_term_unpaid"]);
  assert.equal(blocked.details.currentTermDue, "3399.66");
  const invoice = await models.StudentInvoiceModel.findById(blocked.details.invoiceId);
  assert.deepEqual(
    invoice.installments.map((part) => text(part.amount)),
    ["3399.66", "6800.34"],
  );
  await pay(as, { studentId: who.student._id, amount: "3399.66" });
  assert.equal((await ok("GET", `${url}/eligibility`, null, { as })).outcome, "eligible");
  assert.equal((await confirm(as, registration)).status, 200);
  assert.equal(await models.StudentInvoiceModel.countDocuments({ studentId: who.student._id }), 1);
  await checkLedger(who.student._id);
});

test("3 and 4. a sponsored student enrolls unpaid; cost, funding and debt stay apart", async () => {
  const uni = await institution(GOVERNMENT);
  const { as, terms } = uni;
  const who = await addStudent(uni);
  const registration = await register(uni, who, terms[0], 20);

  const refused = await confirm(as, registration);
  assert.deepEqual(refused.details.reasons, ["sponsorship_not_approved"]);
  await approveAgreement(as, who.enrollment);
  assert.equal((await confirm(as, registration)).status, 200);
  assert.equal(await models.StudentInvoiceModel.countDocuments({ studentId: who.student._id }), 0);

  const costs = await models.StudentServiceCostModel.find({ studentId: who.student._id }).sort({
    category: -1,
  });
  assert.deepEqual(
    costs.map((cost) => [
      cost.category,
      text(cost.fullCost),
      text(cost.governmentFunded),
      text(cost.studentObligation),
    ]),
    [
      ["tuition", "20000.00", "17000.00", "3000.00"],
      ["registration", "200.00", "200.00", "0.00"],
    ],
  );
  const { totals } = await accountOf(who.enrollment);
  assert.equal(text(totals.serviceCost), "20200.00");
  assert.equal(text(totals.governmentFunded), "17200.00");
  assert.equal(text(totals.balance), "3000.00");

  // The debt does not stop the next term, and confirming twice adds nothing.
  assert.equal((await confirm(as, registration)).status, 200);
  assert.equal((await confirm(as, await register(uni, who, terms[1], 20))).status, 200);
  assert.equal(text((await accountOf(who.enrollment)).totals.balance), "6000.00");
  await checkLedger(who.student._id);

  // Costs that do not add up are refused by the model itself.
  const wrong = new models.StudentServiceCostModel({
    ...costs[0].toObject(),
    _id: newId(),
    governmentFunded: "1.00",
  });
  await assert.rejects(wrong.validate(), /fullCost must equal/);
});

test("5. a month has cafeteria service or cash, never both", async () => {
  const uni = await institution(GOVERNMENT);
  const { as, terms } = uni;
  const who = await addStudent(uni);
  await approveAgreement(as, who.enrollment);
  await confirm(as, await register(uni, who, terms[0]));
  await models.HousingAllocationModel.create({
    tenantId: uni.tenantId,
    studentId: who.student._id,
    roomId: newId(),
    status: "checked_in",
    checkIn: { at: day("2025-09-05") },
  });
  const month = (value) =>
    ok(
      "POST",
      "/service-costs/record-month",
      { academicTermId: terms[0]._id, month: value },
      { as },
    );
  assert.deepEqual((await month("2025-09")).results, { "meal.recorded": 1, "housing.recorded": 1 });

  const choose = (effectiveFrom) =>
    ok(
      "POST",
      "/service-choices",
      {
        enrollmentId: who.enrollment._id,
        choice: "nonCafe",
        effectiveFrom,
        payoutAccount: { provider: "cbe", accountName: "Hana", accountNumber: "1000123" },
      },
      { as },
    );
  const decide = (choice) =>
    call("POST", `/service-choices/${choice._id}/decision`, { decision: "approved" }, { as });
  // September already has cafeteria meals.
  assert.equal((await decide(await choose("2025-09"))).code, "month_already_recorded");
  const choice = await choose("2025-10");
  assert.equal(choice.payoutAccount, undefined, "the account number is not returned");
  assert.equal((await decide(choice)).status, 200);

  assert.deepEqual((await month("2025-10")).results, {
    "meal.allowance_calculated": 1,
    "housing.recorded": 1,
  });
  assert.deepEqual((await month("2025-10")).results, {
    "meal.already_recorded": 1,
    "housing.already_recorded": 1,
  });
  // The database refuses the second one too, whatever the service does.
  const cash = await models.StudentServiceCostModel.findOne({
    enrollmentId: who.enrollment._id,
    deliveryMode: "cash",
  });
  assert.equal(cash.status, "pending");
  await assert.rejects(
    models.StudentServiceCostModel.create({
      ...cash.toObject(),
      _id: newId(),
      deliveryMode: "in_kind",
      status: "posted",
    }),
    { code: 11000 },
  );

  // 1000 tuition share 1500, September 1500 + 300, October 300. Cash not yet.
  assert.equal(text((await accountOf(who.enrollment)).totals.balance), "3600.00");
  const allowance = await models.StudentAllowancePaymentModel.findOne({
    enrollmentId: who.enrollment._id,
  }).select("+payoutAccount");
  assert.equal(allowance.payoutAccount.accountNumber, "1000123");
  const step = (action, body = {}) =>
    call("POST", `/allowances/${allowance._id}/${action}`, body, { as });
  const transfer = { provider: "cbe", providerReference: "FT1", paidAt: "2025-10-28" };
  assert.equal((await step("pay", transfer)).code, "wrong_status");
  assert.equal((await step("approve")).status, 200);
  assert.equal((await step("fail", { reason: "Wrong account" })).status, 200);
  assert.equal(text((await accountOf(who.enrollment)).totals.balance), "3600.00");
  await step("approve");
  assert.equal((await step("pay", transfer)).status, 200);
  assert.equal((await step("pay", transfer)).status, 200, "a retry changes nothing");
  assert.equal(text((await accountOf(who.enrollment)).totals.balance), "5100.00");

  // The bank sends the money back: the debt goes away again.
  const returned = await call(
    "POST",
    `/service-costs/${cash._id}/reverse`,
    { reason: "Returned by bank" },
    { as },
  );
  assert.equal(returned.status, 200);
  assert.equal(text((await accountOf(who.enrollment)).totals.balance), "3600.00");
  await checkLedger(who.student._id);
});

test("5b. a policy may keep the meal cash out of the student's debt", async () => {
  const uni = await institution({
    ...GOVERNMENT,
    serviceRules: { mealAllowance: "yes", mealAllowanceRecoverable: "no", partialMonth: "daily" },
  });
  const { as, terms } = uni;
  const who = await addStudent(uni);
  await approveAgreement(as, who.enrollment);
  await confirm(as, await register(uni, who, terms[0]));
  const choice = await ok(
    "POST",
    "/service-choices",
    {
      enrollmentId: who.enrollment._id,
      choice: "nonCafe",
      effectiveFrom: "2025-09",
      payoutAccount: { provider: "cbe", accountName: "Hana", accountNumber: "1" },
    },
    { as },
  );
  await ok("POST", `/service-choices/${choice._id}/decision`, { decision: "approved" }, { as });
  // The term ends inside December, so only 20 of its 31 days count.
  await models.AcademicTermModel.updateOne({ _id: terms[0]._id }, { endDate: day("2025-12-21") });
  await ok(
    "POST",
    "/service-costs/record-month",
    { academicTermId: terms[0]._id, month: "2025-12" },
    { as },
  );
  const allowance = await models.StudentAllowancePaymentModel.findOne({
    enrollmentId: who.enrollment._id,
  });
  assert.equal(text(allowance.amount), "967.74");
  await ok("POST", `/allowances/${allowance._id}/approve`, {}, { as });
  await ok(
    "POST",
    `/allowances/${allowance._id}/pay`,
    { provider: "cbe", providerReference: "FT2", paidAt: "2025-12-21" },
    { as },
  );
  const { totals } = await accountOf(who.enrollment);
  assert.equal(text(totals.balance), "1500.00", "tuition share only");
  assert.equal(text(totals.serviceCost), "11167.74");
  assert.equal(text(totals.governmentFunded), "9667.74");
});

test("6. repayments, waivers, adjustments and reversals are ledger entries", async () => {
  const uni = await institution(GOVERNMENT);
  const { as } = uni;
  const who = await addStudent(uni);
  await approveAgreement(as, who.enrollment);
  await confirm(as, await register(uni, who, uni.terms[0], 20));
  const account = await accountOf(who.enrollment); // 3000.00
  const url = `/cost-sharing-accounts/${account._id}/entries`;
  const balance = async () => text((await accountOf(who.enrollment)).totals.balance);

  const waiver = { entryType: "waiver", amount: "500.00", reason: "Disability support" };
  const entry = await ok("POST", url, waiver, { as, key: "w1" });
  assert.equal((await ok("POST", url, waiver, { as, key: "w1" }))._id, entry._id);
  assert.equal(await balance(), "2500.00");
  assert.equal(
    (await call("POST", url, { ...waiver, amount: "1.00" }, { as, key: "w1" })).code,
    "idempotency_key_reused",
  );
  assert.equal((await call("POST", url, { ...waiver, reason: " " }, { as, key: "w2" })).status, 400);
  assert.equal(
    (await call("POST", url, { ...waiver, amount: "2500.01" }, { as, key: "w3" })).code,
    "above_balance",
  );
  await ok(
    "POST",
    url,
    { entryType: "adjustment", direction: "debit", amount: "100.00", reason: "Lost book" },
    { as, key: "a1" },
  );
  const payment = await pay(as, {
    studentId: who.student._id,
    costSharingAccountId: account._id,
    amount: "600.00",
  });
  assert.equal(await balance(), "2000.00");
  await ok("POST", `/ledger/${entry._id}/reverse`, { reason: "Wrong student" }, { as });
  assert.equal(await balance(), "2500.00");
  assert.equal(
    (await call("POST", `/ledger/${entry._id}/reverse`, { reason: "Again" }, { as })).code,
    "already_reversed",
  );
  await ok("POST", `/payments/${payment._id}/reverse`, { reason: "Cheque refused" }, { as });
  assert.equal(await balance(), "3100.00");
  const { totals } = await accountOf(who.enrollment);
  assert.deepEqual(
    ["studentObligation", "repaid", "waived", "adjusted"].map((field) => text(totals[field])),
    ["3000.00", "0.00", "0.00", "100.00"],
  );

  const lines = await checkLedger(who.student._id);
  assert.equal(lines.length, 6);
  await assert.rejects(
    models.StudentAccountTransactionModel.updateOne({ _id: entry._id }, { amount: "1" }),
    /cannot be changed/,
  );
  await assert.rejects(
    models.StudentAccountTransactionModel.deleteMany({ studentId: who.student._id }),
    /cannot be changed/,
  );
  await assert.rejects(lines[0].set({ reason: "x" }).save(), /cannot be changed/);
  const logs = await models.AuditLogModel.find({ tenantId: uni.tenantId, action: "post_waiver" });
  assert.equal(logs.length, 1);
  assert.equal(String(logs[0].actorId), as.id);
  assert.equal(logs[0].reason, "Disability support");
  assert.equal(JSON.parse(logs[0].details).financialPolicyVersionId, uni.policy._id);
});

test("7 and 8. temporary certificate with a debt, final one after settlement", async () => {
  const uni = await institution(GOVERNMENT);
  const { as } = uni;
  const who = await addStudent(uni);
  await approveAgreement(as, who.enrollment);
  await confirm(as, await register(uni, who, uni.terms[0], 20));
  const application = await graduate(uni, who);

  const refused = await certificate(as, application, "degree_certificate");
  assert.equal(refused.status, 409);
  assert.deepEqual(refused.details.reasons, ["cost_sharing_unsettled"]);
  assert.equal(refused.details.costSharingBalance, "3000.00");
  assert.equal(refused.details.financialPolicyVersionId, uni.policy._id);

  const temporary = await certificate(as, application, "temporary_certificate");
  assert.equal(temporary.status, 200);
  assert.equal(temporary.data.document.certificate.certificateName.en, "Hana Tesfaye");
  const again = await certificate(as, application, "temporary_certificate");
  assert.equal(again.data.document._id, temporary.data.document._id);
  let account = await accountOf(who.enrollment);
  assert.equal(account.status, "due");

  const repay = (amount) =>
    pay(as, { studentId: who.student._id, costSharingAccountId: account._id, amount });
  await repay("2999.99");
  assert.equal((await certificate(as, application, "degree_certificate")).status, 409);
  await repay("0.01");
  account = await accountOf(who.enrollment);
  assert.equal(account.status, "settled");
  const final = await certificate(as, application, "degree_certificate");
  assert.equal(final.status, 200);
  assert.equal(final.data.document.replacesId, temporary.data.document._id);
  const old = await models.IssuedDocumentModel.findById(temporary.data.document._id);
  assert.equal(old.status, "superseded");
  const saved = await models.GraduationApplicationModel.findById(application._id);
  assert.equal(String(saved.conferral.certificateDocumentId), final.data.document._id);
  assert.equal(String(saved.conferral.temporaryCertificateDocumentId), String(old._id));
  const decisions = await models.CertificateDecisionModel.find({
    graduationApplicationId: application._id,
  });
  assert.deepEqual(
    decisions.map((decision) => decision.outcome),
    ["refused", "approved", "refused", "approved"],
  );
});

test("7b. no temporary certificate when policy or academics refuse it", async () => {
  const strict = await institution({
    ...GOVERNMENT,
    certificateRules: { payableDebt: "block", costSharingDebt: "block" },
  });
  const who = await addStudent(strict);
  await approveAgreement(strict.as, who.enrollment);
  await confirm(strict.as, await register(strict, who, strict.terms[0]));
  const blocked = await certificate(
    strict.as,
    await graduate(strict, who),
    "temporary_certificate",
  );
  assert.deepEqual(blocked.details.reasons, ["cost_sharing_blocks_certificates"]);

  // No debt at all, but the degree audit failed.
  const other = await addStudent(strict);
  const application = await graduate(strict, other, {
    audit: { outcome: "not_eligible" },
    status: "submitted",
  });
  const academic = await certificate(strict.as, application, "degree_certificate");
  assert.deepEqual(academic.details.reasons, ["not_academically_eligible"]);
  assert.equal(academic.details.academicEligibility, "not_eligible");
});

test("9. a tenant never sees or changes another tenant's records", async () => {
  const a = await institution(GOVERNMENT);
  const b = await institution(PRIVATE);
  const who = await addStudent(b);
  const registration = await register(b, who, b.terms[0]);
  await confirm(b.as, registration);
  const invoice = await models.StudentInvoiceModel.findOne({ tenantId: b.tenantId });
  const payment = await ok(
    "POST",
    "/payments",
    { studentId: who.student._id, amount: "5.00", method: "cash", paidAt: "2026-02-02" },
    { as: b.as, key: "k" },
  );
  const sponsored = await addStudent(b);
  const account = await models.StudentCostSharingAccountModel.create({
    tenantId: b.tenantId,
    studentId: sponsored.student._id,
    enrollmentId: sponsored.enrollment._id,
    financialPolicyVersionId: b.policy._id,
  });
  const application = await graduate(b, who);
  const reason = { reason: "Attack" };
  const attempts = [
    ["GET", `/policies/${b.policy._id}`],
    ["PATCH", `/policies/${b.policy._id}`, { legalBasis: "x" }],
    ["POST", `/policies/${b.policy._id}/retire`, reason],
    ["POST", "/policies", { previousVersionId: b.policy._id }],
    ["GET", `/fee-schedules/${b.feeSchedule._id}`],
    ["GET", `/invoices/${invoice._id}`],
    ["POST", `/invoices/${invoice._id}/void`, reason],
    ["GET", `/payments/${payment._id}`],
    ["POST", `/payments/${payment._id}/confirm`, {}],
    ["POST", `/payments/${payment._id}/reverse`, reason],
    ["GET", `/cost-sharing-accounts/${account._id}`],
    [
      "POST",
      `/cost-sharing-accounts/${account._id}/entries`,
      { entryType: "adjustment", direction: "debit", amount: "1.00", ...reason },
    ],
    ["GET", `/term-registrations/${registration._id}/eligibility`],
    ["POST", `/term-registrations/${registration._id}/confirm`, {}],
    [
      "POST",
      `/graduation-applications/${application._id}/certificates`,
      { certificateType: "degree_certificate" },
    ],
    [
      "POST",
      "/payments",
      { studentId: who.student._id, amount: "5.00", method: "cash", paidAt: "2026-02-02" },
    ],
  ];
  for (const [method, url, body] of attempts) {
    const result = await call(method, url, body, { as: a.as, key: "attack" });
    assert.equal(result.status, 404, `${method} ${url} gave ${result.status}`);
  }
  assert.equal((await call("GET", "/invoices", null, { as: a.as })).pagination.total, 0);
  assert.equal(
    (await call("GET", "/policies", null, { as: a.as })).data.every(
      (policy) => policy.tenantId === String(a.tenantId),
    ),
    true,
  );
  // A tenant id in the body is ignored, and scopes must be the tenant's own.
  const draft = await ok(
    "POST",
    "/policies",
    { code: "mine", name: name("Mine"), tenantId: b.tenantId },
    { as: a.as },
  );
  assert.equal(draft.tenantId, String(a.tenantId));
  const cohort = await models.CohortModel.collection.insertOne({ tenantId: b.tenantId, code: "x" });
  assert.equal(
    (await call("PATCH", `/policies/${draft._id}`, { cohortIds: [cohort.insertedId] }, { as: a.as }))
      .code,
    "invalid_scope",
  );
  // Being signed in to a tenant one does not belong to gives nothing.
  const stranger = { id: a.as.id, tenantId: String(b.tenantId) };
  assert.equal((await call("GET", "/invoices", null, { as: stranger })).status, 403);
  assert.equal((await call("GET", "/invoices", null, {})).status, 401);
  const reader = await addStaff(
    b.tenantId,
    (await models.PermissionModel.find({ code_name: "view_finance" })).map((p) => p._id),
  );
  assert.equal((await call("GET", "/invoices", null, { as: reader })).status, 200);
  assert.equal(
    (await call("POST", `/payments/${payment._id}/confirm`, {}, { as: reader })).status,
    403,
  );
});

test("10. retries and simultaneous requests do not duplicate records", async () => {
  const uni = await institution(PRIVATE);
  const { as } = uni;
  const who = await addStudent(uni);
  const registration = await register(uni, who, uni.terms[0]);
  const url = `/term-registrations/${registration._id}`;
  const five = (work) => Promise.all(Array.from({ length: 5 }, work));

  const charged = await five(() => call("POST", `${url}/charges`, {}, { as }));
  assert.deepEqual(charged.map((result) => result.status), [200, 200, 200, 200, 200]);
  assert.equal(new Set(charged.map((result) => result.data.invoice._id)).size, 1);

  const body = {
    studentId: who.student._id,
    amount: "4000.00",
    method: "mobile_money",
    provider: "telebirr",
    providerReference: "CJ82K1",
    paidAt: "2026-02-02",
  };
  const recorded = await five(() => call("POST", "/payments", body, { as, key: "same" }));
  assert.equal(new Set(recorded.map((result) => result.data?._id)).size, 1);
  const { _id } = recorded[0].data;
  assert.equal((await call("POST", "/payments", body, { as, key: "other" })).code, "duplicate_reference");
  assert.equal(
    (await call("POST", "/payments", { ...body, amount: "1.00" }, { as, key: "same" })).code,
    "idempotency_key_reused",
  );
  assert.equal((await call("POST", "/payments", body, { as })).status, 400);

  const confirmed = await five(() => call("POST", `/payments/${_id}/confirm`, {}, { as }));
  assert.deepEqual(confirmed.map((result) => result.status), [200, 200, 200, 200, 200]);
  const invoice = await models.StudentInvoiceModel.findOne({ studentId: who.student._id });
  assert.equal(text(invoice.totals.paid), "4000.00");
  assert.equal(text(invoice.totals.balance), "6200.00");
  const lines = await checkLedger(who.student._id);
  assert.deepEqual(lines.map((line) => line.entryType), ["charge", "payment"]);
});

test("add and drop replace the invoice and keep the money", async () => {
  const uni = await institution(PRIVATE);
  const { as } = uni;
  const who = await addStudent(uni);
  const registration = await register(uni, who, uni.terms[0]); // 10200.00
  await confirm(as, registration);
  await pay(as, { studentId: who.student._id, amount: "5000.00" });
  const course = await addCourse(uni, who, registration, 3);
  const url = `/term-registrations/${registration._id}/charges`;
  let { invoice } = await ok("POST", url, {}, { as });
  assert.equal(invoice.totals.total, "13200.00");
  assert.equal(invoice.totals.paid, "5000.00");
  await models.StudentCourseRegistrationModel.updateMany(
    { studentId: who.student._id, _id: { $ne: course._id } },
    { status: "dropped", current: "no" },
  );
  ({ invoice } = await ok("POST", url, {}, { as })); // 3 credits: 3200.00
  assert.equal(invoice.totals.balance, "0.00");
  assert.equal(invoice.status, "paid");
  const payment = await models.PaymentModel.findOne({ studentId: who.student._id });
  assert.equal(text(payment.unallocatedAmount), "1800.00");
  assert.equal(
    await models.StudentInvoiceModel.countDocuments({ studentId: who.student._id, status: "voided" }),
    2,
  );
  await checkLedger(who.student._id);
  // The credit then pays the next term's invoice by itself.
  await confirm(as, await register(uni, who, uni.terms[1]));
  const next = await models.StudentInvoiceModel.findOne({
    studentId: who.student._id,
    academicTermId: uni.terms[1]._id,
  });
  assert.equal(text(next.totals.paid), "1800.00");
  await checkLedger(who.student._id);
});

test("policies: complete to publish, fixed afterwards, newest version wins", async () => {
  const uni = await institution(PRIVATE);
  const { as } = uni;
  const base = { name: name("X"), validFrom: "2025-01-01" };
  const bad = await ok(
    "POST",
    "/policies",
    { ...base, code: "bad", ...GOVERNMENT, serviceRules: { mealAllowance: "yes" } },
    { as },
  );
  const refused = await call("POST", `/policies/${bad._id}/publish`, {}, { as });
  assert.equal(refused.code, "cannot_publish");
  assert.equal(refused.details.length, 2); // mealAllowanceRecoverable, legalBasis
  assert.equal(
    (await call("PATCH", `/policies/${uni.policy._id}`, { legalBasis: "x" }, { as })).code,
    "not_a_draft",
  );
  assert.equal(
    (await call("PATCH", `/policies/${bad._id}`, { registrationRules: { toleratedBalance: "-1" } }, { as }))
      .status,
    400,
  );

  const who = await addStudent(uni);
  const first = await register(uni, who, uni.terms[0]);
  await confirm(as, first);
  const next = await ok(
    "POST",
    "/policies",
    { previousVersionId: uni.policy._id, registrationRules: { priorBalance: "ignore" } },
    { as },
  );
  assert.equal(next.version, 2);
  assert.equal(next.previousVersionId, uni.policy._id);
  await ok("POST", `/policies/${next._id}/publish`, {}, { as });
  assert.equal((await confirm(as, await register(uni, who, uni.terms[1]))).status, 200);
  // The first decision still names version 1.
  const old = await models.StudentTermRegistrationModel.findById(first._id);
  assert.equal(String(old.financialCheck.financialPolicyVersionId), uni.policy._id);
});

test("one institution can run both models at once", async () => {
  const uni = await institution(PRIVATE);
  const { as } = uni;
  const draft = await ok(
    "POST",
    "/policies",
    {
      ...GOVERNMENT,
      code: "regular",
      name: name("Regular"),
      legalBasis: "Reg.",
      validFrom: "2025-01-01",
      assignmentMode: "assigned_only",
    },
    { as },
  );
  await ok("POST", `/policies/${draft._id}/publish`, {}, { as });
  const evening = await addStudent(uni);
  const regular = await addStudent(uni);
  await models.StudentProgramEnrollmentModel.updateOne(
    { _id: regular.enrollment._id },
    { financialPolicyCode: "regular" },
  );
  await approveAgreement(as, regular.enrollment);
  for (const [who, invoices] of [
    [evening, 1],
    [regular, 0],
  ]) {
    assert.equal((await confirm(as, await register(uni, who, uni.terms[0]))).status, 200);
    assert.equal(
      await models.StudentInvoiceModel.countDocuments({ studentId: who.student._id }),
      invoices,
    );
  }
  // A second automatic policy with the same scope is an error, not a guess.
  const twin = await ok(
    "POST",
    "/policies",
    { ...PRIVATE, code: "twin", name: name("Twin"), legalBasis: "x", validFrom: "2025-01-01" },
    { as },
  );
  await ok("POST", `/policies/${twin._id}/publish`, {}, { as });
  const other = await addStudent(uni);
  assert.equal(
    (await confirm(as, await register(uni, other, uni.terms[0]))).code,
    "ambiguous_financial_policy",
  );
});

// ---- Sponsors, and the points of the design review ----

const addSponsor = (as, code = "police") =>
  ok(
    "POST",
    "/sponsors",
    { code, name: name(code), sponsorType: "government_agency" },
    { as },
  );
let request = 0;
const sponsorFor = async (as, sponsor, people, values) => {
  request += 1;
  const records = await ok(
    "POST",
    "/sponsorships",
    {
      sponsorId: sponsor._id,
      enrollmentIds: people.map((who) => who.enrollment._id),
      validFrom: "2025-01-01",
      ...values,
    },
    { as, key: `sponsor-${request}` },
  );
  const result = await ok(
    "POST",
    "/sponsorships/decision",
    { sponsorshipIds: records.map((record) => record._id), decision: "approved" },
    { as },
  );
  return { records, result };
};
const tuition = (percent) => ({ coverage: [{ category: "tuition", percent }] });
const invoicesOf = async (who, term) => {
  const list = await models.StudentInvoiceModel.find({
    studentId: who.student._id,
    academicTermId: term._id,
    status: { $ne: "voided" },
  });
  return {
    own: list.find((invoice) => !invoice.sponsorId),
    sponsors: list.filter((invoice) => invoice.sponsorId),
  };
};
const PAY_FIRST = {
  registrationRules: { priorBalance: "previous_terms", currentTermPayment: "full" },
};

test("sponsors pay 100, 25 or 10 percent and the student pays the rest", async () => {
  const uni = await institution(PAY_FIRST);
  const { as, terms } = uni;
  const sponsor = await addSponsor(as);
  for (const [percent, student, sponsored] of [
    [100, "200.00", "10000.00"],
    [25, "7700.00", "2500.00"],
    [10, "9200.00", "1000.00"],
    [33.33, "6867.00", "3333.00"],
  ]) {
    const who = await addStudent(uni);
    await sponsorFor(as, sponsor, [who], tuition(percent));
    const registration = await register(uni, who, terms[0]);
    const blocked = await confirm(as, registration);
    assert.deepEqual(blocked.details.reasons, ["current_term_unpaid"]);
    assert.equal(blocked.details.currentTermDue, student);
    const { own, sponsors } = await invoicesOf(who, terms[0]);
    assert.equal(text(own.totals.subtotal), "10200.00");
    assert.equal(text(own.totals.total), student);
    assert.equal(sponsors.length, 1);
    assert.equal(text(sponsors[0].totals.balance), sponsored);
    // The student's own part is enough; the sponsor may pay later.
    await pay(as, { studentId: who.student._id, amount: student });
    assert.equal((await confirm(as, registration)).status, 200);
    assert.equal((await confirm(as, await register(uni, who, terms[1]))).details.priorBalance, "0.00");
    await checkLedger(who.student._id);
  }
});

test("everything paid by two sponsors leaves the student nothing to pay", async () => {
  const uni = await institution(PAY_FIRST);
  const { as, terms } = uni;
  const who = await addStudent(uni);
  const [first, second] = [await addSponsor(as, "one"), await addSponsor(as, "two")];
  await sponsorFor(as, first, [who], tuition(75));
  // Together 105 percent of tuition: refused.
  const { result } = await sponsorFor(as, second, [who], tuition(30));
  assert.equal(result.errors[0].code, "above_100_percent");
  await sponsorFor(as, second, [who], {
    coverage: [
      { category: "tuition", percent: 25 },
      { category: "registration", percent: 100 },
    ],
  });
  assert.equal((await confirm(as, await register(uni, who, terms[0]))).status, 200);
  const { own, sponsors } = await invoicesOf(who, terms[0]);
  assert.equal(own.status, "paid");
  assert.deepEqual(sponsors.map((i) => text(i.totals.total)).sort(), ["2700.00", "7500.00"]);
  await checkLedger(who.student._id);
});

test("a sponsorship covers chosen semesters, years or dates", async () => {
  const uni = await institution(PRIVATE);
  const { as, terms } = uni;
  const sponsor = await addSponsor(as);
  const year = await models.AcademicYearModel.collection.insertOne({
    tenantId: uni.tenantId,
    code: "y",
    startDate: day("2026-01-15"),
    endDate: day("2026-09-01"),
  });
  await models.AcademicTermModel.updateOne(
    { _id: terms[1]._id },
    { academicYearId: year.insertedId },
  );
  for (const period of [
    { academicTermIds: [terms[1]._id] },
    { academicYearIds: [year.insertedId] },
    { validFrom: "2026-01-15", validUntil: "2026-09-01" },
  ]) {
    const who = await addStudent(uni);
    await sponsorFor(as, sponsor, [who], { validFrom: undefined, ...period, ...tuition(50) });
    // Another sponsor may take the other semester completely, but not this one.
    const other = await addSponsor(as, `other-${who.student._id}`);
    const elsewhere = { validFrom: undefined, academicTermIds: [terms[0]._id], ...tuition(100) };
    assert.equal((await sponsorFor(as, other, [who], elsewhere)).result.errors.length, 0);
    const same = { ...elsewhere, academicTermIds: [terms[1]._id], ...tuition(60) };
    assert.equal((await sponsorFor(as, other, [who], same)).result.errors.length, 1);
    for (const term of terms) {
      const registration = await register(uni, who, term);
      await ok("POST", `/term-registrations/${registration._id}/charges`, {}, { as });
    }
    assert.equal(text((await invoicesOf(who, terms[0])).own.totals.total), "200.00");
    assert.equal(text((await invoicesOf(who, terms[1])).own.totals.total), "5200.00");
    await checkLedger(who.student._id);
  }
  const bad = { sponsorId: sponsor._id, enrollmentIds: [String(newId())], ...tuition(5) };
  const both = { ...bad, academicTermIds: [terms[0]._id], validFrom: "2026-01-01" };
  assert.equal((await call("POST", "/sponsorships", both, { as, key: "x" })).code, "invalid_period");
  assert.equal((await call("POST", "/sponsorships", bad, { as, key: "x" })).code, "invalid_period");
});

test("a yearly maximum, repeated courses and an own scholarship", async () => {
  const uni = await institution(PRIVATE);
  const { as, terms } = uni;
  await models.AcademicTermModel.updateOne(
    { _id: terms[1]._id },
    { academicYearId: terms[0].academicYearId },
  );
  const sponsor = await addSponsor(as);
  const capped = await addStudent(uni);
  await sponsorFor(as, sponsor, [capped], {
    ...tuition(100),
    maximumAmount: "12000.00",
    maximumPer: "year",
  });
  for (const term of terms) {
    await ok("POST", `/term-registrations/${(await register(uni, capped, term))._id}/charges`, {}, { as });
  }
  assert.equal(text((await invoicesOf(capped, terms[0])).sponsors[0].totals.total), "10000.00");
  assert.equal(text((await invoicesOf(capped, terms[1])).sponsors[0].totals.total), "2000.00");

  const repeater = await addStudent(uni);
  await sponsorFor(as, sponsor, [repeater], { ...tuition(100), billing: "discount_only" });
  const registration = await register(uni, repeater, terms[0], 6);
  const repeated = await addCourse(uni, repeater, registration, 4);
  await models.StudentCourseRegistrationModel.updateOne({ _id: repeated._id }, { attemptNumber: 2 });
  await ok("POST", `/term-registrations/${registration._id}/charges`, {}, { as });
  const { own, sponsors } = await invoicesOf(repeater, terms[0]);
  assert.equal(text(own.totals.total), "4200.00");
  assert.equal(own.discounts[0].type, "scholarship");
  assert.equal(sponsors.length, 0);
  await checkLedger(repeater.student._id);
});

test("one payment for many students is divided by hand, line by line", async () => {
  const uni = await institution(PRIVATE);
  const { as, terms } = uni;
  const sponsor = await addSponsor(as);
  const people = await Promise.all([1, 2, 3].map(() => addStudent(uni)));
  await sponsorFor(as, sponsor, people, tuition(75));
  for (const who of people) await confirm(as, await register(uni, who, terms[0]));
  const bills = await Promise.all(people.map(async (who) => (await invoicesOf(who, terms[0])).sponsors[0]));
  const statement = async () =>
    (await ok("GET", `/sponsors/${sponsor._id}/statement`, null, { as })).balances[0];
  assert.deepEqual(await statement(), {
    currency: "ETB",
    owed: "22500.00",
    openInvoices: 3,
    students: 3,
    unallocated: "0.00",
  });

  const body = {
    sponsorId: sponsor._id,
    payerType: "sponsor",
    amount: "20000.00",
    method: "bank_transfer",
    provider: "cbe",
    providerReference: "BULK1",
    paidAt: "2026-02-02",
  };
  const payment = await ok("POST", "/payments", body, { as, key: "bulk" });
  assert.equal(payment.personId, undefined);
  const parts = [
    { invoiceId: bills[0]._id, amount: "7500.00" },
    { invoiceId: bills[1]._id, amount: "7500.00" },
  ];
  const url = `/payments/${payment._id}`;
  const tooMuch = [{ invoiceId: bills[0]._id, amount: "7500.01" }];
  assert.equal((await call("POST", `${url}/confirm`, { allocations: tooMuch }, { as })).code, "above_balance");
  await ok("POST", `${url}/confirm`, { allocations: parts }, { as });
  await ok("POST", `${url}/confirm`, { allocations: parts }, { as }); // A retry.
  assert.deepEqual(
    [(await statement()).owed, (await statement()).unallocated],
    ["7500.00", "5000.00"],
  );
  // The 5000.00 left is the sponsor's. No student's new invoice takes it.
  const next = await register(uni, people[2], terms[1]);
  await confirm(as, next);
  await pay(as, { studentId: people[2].student._id, amount: "2700.00" });
  assert.equal((await confirm(as, next)).status, 200);
  assert.equal((await statement()).unallocated, "5000.00");
  const lines = await models.StudentAccountTransactionModel.find({ paymentId: payment._id });
  assert.deepEqual(lines.map((line) => text(line.amount)), ["7500.00", "7500.00"]);
  assert.equal(new Set(lines.map((line) => String(line.studentId))).size, 2);

  // The rest is given out later; the bank then takes everything back.
  await ok("POST", `${url}/allocate`, { allocations: [{ invoiceId: bills[2]._id, amount: "5000.00" }] }, { as });
  const again = { allocations: [{ invoiceId: bills[2]._id, amount: "0.01" }] };
  assert.equal((await call("POST", `${url}/allocate`, again, { as })).code, "above_payment");
  await ok("POST", `${url}/reverse`, { reason: "Bounced" }, { as });
  for (const bill of bills) {
    const saved = await models.StudentInvoiceModel.findById(bill._id);
    assert.equal(text(saved.totals.balance), "7500.00");
  }
  for (const who of people) await checkLedger(who.student._id);

  // An outside payer cannot use another sponsor's invoice.
  const other = await addSponsor(as, "other");
  const wrong = await ok(
    "POST",
    "/payments",
    { ...body, sponsorId: other._id, providerReference: "BULK2" },
    { as, key: "bulk2" },
  );
  assert.equal(
    (await call("POST", `/payments/${wrong._id}/confirm`, { allocations: parts }, { as })).code,
    "other_sponsor",
  );
  assert.equal(
    (await call("POST", "/payments", { ...body, sponsorId: undefined, payerType: "student" }, { as, key: "b3" })).status,
    400,
  );
});

test("an employer repays the cost sharing of several graduates at once", async () => {
  const uni = await institution(GOVERNMENT);
  const { as } = uni;
  const people = [await addStudent(uni), await addStudent(uni)];
  const allocations = [];
  for (const who of people) {
    const account = await approveAgreement(as, who.enrollment);
    const opening = { entryType: "opening_balance", amount: "4000.00", reason: "Paper records" };
    await ok("POST", `/cost-sharing-accounts/${account._id}/entries`, opening, { as, key: `o${account._id}` });
    assert.equal(
      (await call("POST", `/cost-sharing-accounts/${account._id}/entries`, opening, { as, key: `p${account._id}` })).code,
      "opening_balance_exists",
    );
    allocations.push({ costSharingAccountId: account._id, amount: "4000.00" });
  }
  const payment = await ok(
    "POST",
    "/payments",
    {
      payerType: "sponsor",
      payerName: "Ethio Employer",
      amount: "8000.00",
      method: "cheque",
      provider: "cbe",
      providerReference: "CH1",
      paidAt: "2026-02-02",
    },
    { as, key: "graduates" },
  );
  await ok("POST", `/payments/${payment._id}/confirm`, { allocations }, { as });
  for (const who of people) {
    const { totals } = await accountOf(who.enrollment);
    assert.deepEqual([text(totals.opening), text(totals.balance)], ["4000.00", "0.00"]);
  }
  await ok("POST", `/payments/${payment._id}/reverse`, { reason: "Refused" }, { as });
  for (const who of people) {
    assert.equal(text((await accountOf(who.enrollment)).totals.balance), "4000.00");
    await checkLedger(who.student._id);
  }
});

test("a late approval, add/drop and an early end move the bill, not the money", async () => {
  const uni = await institution(PRIVATE);
  const { as, terms } = uni;
  const who = await addStudent(uni);
  const sponsor = await addSponsor(as);
  const registration = await register(uni, who, terms[0]);
  await confirm(as, registration); // Billed 10200.00 before the approval.
  const { records } = await sponsorFor(as, sponsor, [who], tuition(50));
  let bills = await invoicesOf(who, terms[0]);
  assert.equal(text(bills.own.totals.total), "5200.00");
  const payment = await ok(
    "POST",
    "/payments",
    { sponsorId: sponsor._id, payerType: "sponsor", amount: "5000.00", method: "cash", paidAt: "2026-02-02" },
    { as, key: "early" },
  );
  await ok(
    "POST",
    `/payments/${payment._id}/confirm`,
    { allocations: [{ invoiceId: bills.sponsors[0]._id, amount: "5000.00" }] },
    { as },
  );
  await addCourse(uni, who, registration, 2);
  await ok("POST", `/term-registrations/${registration._id}/charges`, {}, { as });
  bills = await invoicesOf(who, terms[0]);
  assert.equal(text(bills.own.totals.total), "6200.00");
  assert.equal(text(bills.sponsors[0].totals.paid), "5000.00");
  assert.equal(text(bills.sponsors[0].totals.balance), "1000.00");
  await checkLedger(who.student._id);

  assert.equal(
    (await call("POST", `/invoices/${bills.sponsors[0]._id}/void`, { reason: "x" }, { as })).code,
    "sponsor_invoice",
  );
  await ok(
    "POST",
    `/sponsorships/${records[0]._id}/end`,
    { academicTermId: terms[0]._id, reason: "Left the employer" },
    { as },
  );
  bills = await invoicesOf(who, terms[0]);
  assert.equal(bills.sponsors.length, 0);
  assert.equal(text(bills.own.totals.balance), "12200.00");
  const saved = await models.PaymentModel.findById(payment._id);
  assert.equal(text(saved.unallocatedAmount), "5000.00");
  await checkLedger(who.student._id);
});

test("policy: debts of another program and of a sponsor", async () => {
  for (const [debtRules, status] of [
    [{}, 409],
    [{ scope: "enrollment" }, 200],
  ]) {
    const uni = await institution({ ...PRIVATE, debtRules });
    const who = await addStudent(uni);
    const enrollment = await models.StudentProgramEnrollmentModel.create({
      tenantId: uni.tenantId,
      studentId: who.student._id,
      enrollmentNumber: `second-${who.student._id}`,
      programId: newId(),
      status: "active",
    });
    await confirm(uni.as, await register(uni, who, uni.terms[0]));
    const second = { student: who.student, enrollment };
    assert.equal((await confirm(uni.as, await register(uni, second, uni.terms[1]))).status, status);
  }
  const uni = await institution({ ...PRIVATE, debtRules: { sponsorInvoices: "count" } });
  const who = await addStudent(uni);
  await sponsorFor(uni.as, await addSponsor(uni.as), [who], {
    coverage: ["tuition", "registration"].map((category) => ({ category, percent: 100 })),
  });
  await confirm(uni.as, await register(uni, who, uni.terms[0]));
  const blocked = await confirm(uni.as, await register(uni, who, uni.terms[1]));
  assert.equal(blocked.details.priorBalance, "10200.00");
});

test("policy: an official transcript can wait for settlement", async () => {
  const uni = await institution({
    ...GOVERNMENT,
    certificateRules: { ...GOVERNMENT.certificateRules, officialTranscript: "requires_settlement" },
  });
  const who = await addStudent(uni);
  await approveAgreement(uni.as, who.enrollment);
  await confirm(uni.as, await register(uni, who, uni.terms[0]));
  const ask = (copyType) =>
    ok("GET", `/enrollments/${who.enrollment._id}/transcript-clearance?copyType=${copyType}`, null, { as: uni.as });
  assert.deepEqual((await ask("official")).reasons, ["cost_sharing_unsettled"]);
  assert.equal((await ask("student_copy")).allowed, true);
});

test("somebody in two programs eats and sleeps once", async () => {
  const uni = await institution(GOVERNMENT);
  const who = await addStudent(uni);
  const enrollment = await models.StudentProgramEnrollmentModel.create({
    tenantId: uni.tenantId,
    studentId: who.student._id,
    enrollmentNumber: `second-${who.student._id}`,
    programId: newId(),
    status: "active",
  });
  for (const own of [who, { student: who.student, enrollment }]) {
    await approveAgreement(uni.as, own.enrollment);
    await confirm(uni.as, await register(uni, own, uni.terms[0]));
  }
  // A room left on the 21st still counts, for 20 days.
  await models.HousingAllocationModel.create({
    tenantId: uni.tenantId,
    studentId: who.student._id,
    roomId: newId(),
    status: "ended",
    checkIn: { at: day("2025-10-01") },
    checkOut: { at: day("2025-10-21") },
  });
  const { results } = await ok(
    "POST",
    "/service-costs/record-month",
    { academicTermId: uni.terms[0]._id, month: "2025-10" },
    { as: uni.as },
  );
  assert.deepEqual(results, {
    "meal.recorded": 1,
    "housing.recorded": 1,
    "meal.already_recorded": 1,
    "housing.already_recorded": 1,
  });
});

test("sponsors belong to one tenant and need permission", async () => {
  const [a, b] = [await institution(PRIVATE), await institution(PRIVATE)];
  const sponsor = await addSponsor(b.as);
  const who = await addStudent(b);
  const mine = await addStudent(a);
  const { records } = await sponsorFor(b.as, sponsor, [who], tuition(10));
  const promise = { validFrom: "2025-01-01", ...tuition(10) };
  const attempts = [
    ["GET", `/sponsors/${sponsor._id}`],
    ["GET", `/sponsors/${sponsor._id}/statement`],
    ["PATCH", `/sponsors/${sponsor._id}`, { status: "inactive" }],
    ["POST", `/sponsorships/${records[0]._id}/end`, { endsAt: "2025-01-01", reason: "x" }],
    ["POST", "/sponsorships", { ...promise, sponsorId: sponsor._id, enrollmentIds: [mine.enrollment._id] }],
    ["GET", `/enrollments/${who.enrollment._id}/transcript-clearance?copyType=official`],
  ];
  for (const [method, url, body] of attempts) {
    assert.equal((await call(method, url, body, { as: a.as, key: "attack" })).status, 404, url);
  }
  const own = await addSponsor(a.as);
  const foreign = { ...promise, sponsorId: own._id, enrollmentIds: [who.enrollment._id] };
  assert.equal((await call("POST", "/sponsorships", foreign, { as: a.as, key: "attack" })).status, 404);
  const body = { ...promise, sponsorId: own._id, enrollmentIds: [mine.enrollment._id] };
  const [first] = await ok("POST", "/sponsorships", body, { as: a.as, key: "again" });
  const [second] = await ok("POST", "/sponsorships", body, { as: a.as, key: "again" });
  assert.equal(first._id, second._id);
  const clerk = await addStaff(
    a.tenantId,
    (await models.PermissionModel.find({ code_name: "manage_sponsors" })).map((p) => p._id),
  );
  const decision = { sponsorshipIds: [first._id], decision: "approved" };
  assert.equal((await call("POST", "/sponsorships/decision", decision, { as: clerk })).status, 403);
  for (const percent of [0, 101]) {
    const wrong = { ...body, coverage: [{ category: "tuition", percent }] };
    assert.equal((await call("POST", "/sponsorships", wrong, { as: a.as, key: `p${percent}` })).status, 400);
  }
});

// ---- Moving to another fee program ----

const inDays = (count) => new Date(Date.now() + count * 24 * 60 * 60 * 1000);
const addTerm = (uni, from, until, academicYearId = newId()) =>
  models.AcademicTermModel.create({
    tenantId: uni.tenantId,
    academicYearId,
    code: String(newId()),
    name: name("Term"),
    startDate: inDays(from),
    endDate: inDays(until),
  });
// Cost sharing found by scope, and a normal program chosen by name.
const twoPrograms = async (government = {}, normal = {}) => {
  const uni = await institution({ ...GOVERNMENT, ...government });
  const draft = await ok(
    "POST",
    "/policies",
    {
      ...PRIVATE,
      code: "normal",
      name: name("Normal"),
      legalBasis: "x",
      validFrom: "2025-01-01",
      assignmentMode: "assigned_only",
      ...normal,
    },
    { as: uni.as },
  );
  await ok("POST", `/policies/${draft._id}/publish`, {}, { as: uni.as });
  const who = await addStudent(uni);
  await approveAgreement(uni.as, who.enrollment);
  const changes = `/policy-changes?enrollmentId=${who.enrollment._id}`;
  const askFor = (term, policyCode = "normal", as = uni.as, more = {}) =>
    call(
      "POST",
      "/policy-changes",
      {
        enrollmentId: who.enrollment._id,
        academicTermId: term._id,
        policyCode,
        reason: "Request",
        ...more,
      },
      { as },
    );
  const act = (change, step, body, as = uni.as) =>
    call("POST", `/policy-changes/${change._id}/${step}`, body, { as });
  const move = async (term, policyCode) => {
    const asked = await askFor(term, policyCode);
    assert.equal(asked.status, 201, JSON.stringify(asked));
    const decided = await act(asked.data, "decision", { decision: "approved" });
    assert.equal(decided.status, 200, JSON.stringify(decided));
    return decided.data;
  };
  return { uni, who, changes, askFor, act, move };
};

test("cost sharing to normal payment starts with a new term, and the old debt stays", async () => {
  const { uni, who, changes, askFor, act, move } = await twoPrograms();
  const { as } = uni;
  const running = await addTerm(uni, -40, 60);
  const next = await addTerm(uni, 80, 200);
  const old = await register(uni, who, running);
  assert.equal((await confirm(as, old)).status, 200);
  assert.equal(text((await accountOf(who.enrollment)).totals.balance), "1500.00");

  // Not inside the running term, not in a past one, not to the same or an unknown one.
  assert.equal((await askFor(running)).code, "term_already_charged");
  assert.equal((await askFor(uni.terms[1])).code, "term_ended");
  assert.equal((await askFor(next, "rules")).code, "same_policy");
  assert.equal((await askFor(next, "nothing")).code, "no_financial_policy");

  const asked = await askFor(next);
  assert.equal(asked.status, 201);
  assert.equal((await askFor(next)).code, "change_exists");
  await act(asked.data, "cancel", { reason: "Mistake" });
  await move(next);
  assert.equal((await ok("GET", changes, null, { as })).length, 2);

  // Add/drop in the running term still follows cost sharing.
  await addCourse(uni, who, old, 2);
  await ok("POST", `/term-registrations/${old._id}/charges`, {}, { as });
  assert.equal(text((await accountOf(who.enrollment)).totals.balance), "1800.00");
  assert.equal((await invoicesOf(who, running)).own, undefined);

  // The next term is registered before it starts and is billed normally.
  assert.equal((await confirm(as, await register(uni, who, next))).status, 200);
  assert.equal(text((await invoicesOf(who, next)).own.totals.total), "10200.00");
  const account = await accountOf(who.enrollment);
  assert.equal(text(account.totals.balance), "1800.00");
  assert.equal(account.status, "accruing", "repaid after study, not at the change");
  const [change] = await ok("GET", `${changes}&status=approved`, null, { as });
  assert.equal((await act(change, "cancel", { reason: "Late" })).code, "term_already_charged");
  await checkLedger(who.student._id);
});

test("a change can wait for a new year, or be forbidden by the policy", async () => {
  const yearly = await twoPrograms({ changeRules: { allowedAt: "new_year" } });
  const year = newId();
  const first = await addTerm(yearly.uni, 30, 100, year);
  const second = await addTerm(yearly.uni, 110, 200, year);
  assert.equal((await yearly.askFor(second)).code, "only_at_new_year");
  await yearly.move(first);
  const fixed = await twoPrograms({ changeRules: { allowedAt: "not_allowed" } });
  assert.equal(
    (await fixed.askFor(await addTerm(fixed.uni, 30, 100))).code,
    "change_not_allowed",
  );
  // Another tenant and staff without the permission are refused.
  assert.equal((await fixed.askFor(first, "normal", yearly.uni.as)).status, 404);
  const visitor = await addStaff(yearly.uni.tenantId, []);
  assert.equal((await yearly.askFor(first, "normal", visitor)).status, 403);
});

test("an approval is checked again when the term was charged meanwhile", async () => {
  const { uni, who, askFor, act } = await twoPrograms();
  const next = await addTerm(uni, 30, 100);
  const { data } = await askFor(next);
  assert.equal((await confirm(uni.as, await register(uni, who, next))).status, 200);
  assert.equal(
    (await act(data, "decision", { decision: "approved" })).code,
    "term_already_charged",
  );
  assert.equal((await act(data, "decision", { decision: "rejected" })).status, 200);
});

test("normal payment to cost sharing needs an approved agreement first", async () => {
  const { uni, who, move } = await twoPrograms();
  const { as } = uni;
  await models.StudentCostSharingAccountModel.deleteMany({ enrollmentId: who.enrollment._id });
  await models.StudentProgramEnrollmentModel.updateOne(
    { _id: who.enrollment._id },
    { financialPolicyCode: "normal" },
  );
  const next = await addTerm(uni, 30, 100);
  await move(next, "rules");
  const registration = await register(uni, who, next);
  assert.deepEqual((await confirm(as, registration)).details.reasons, ["sponsorship_not_approved"]);
  const account = await ok(
    "POST",
    "/cost-sharing-accounts",
    {
      enrollmentId: who.enrollment._id,
      academicTermId: next._id,
      signedAt: "2026-01-01",
      documentPath: "agreements/2.pdf",
    },
    { as },
  );
  await ok("POST", `/cost-sharing-accounts/${account._id}/agreement-decision`, { decision: "approved" }, { as });
  assert.equal((await confirm(as, registration)).status, 200);
  assert.equal(text((await accountOf(who.enrollment)).totals.balance), "1500.00");
});

test("after a change: old meal cash stops and the old debt keeps its certificate rule", async () => {
  const { uni, who, move } = await twoPrograms({}, {
    chargeRules: [{ category: "meal", treatment: "pay_now" }],
    certificateRules: { payableDebt: "block", costSharingDebt: "block" },
  });
  const { as } = uni;
  assert.equal((await confirm(as, await register(uni, who, uni.terms[1]))).status, 200);
  const choice = await ok(
    "POST",
    "/service-choices",
    {
      enrollmentId: who.enrollment._id,
      choice: "nonCafe",
      effectiveFrom: "2026-03",
      payoutAccount: { provider: "cbe", accountName: "Hana", accountNumber: "1000123" },
    },
    { as },
  );
  await ok("POST", `/service-choices/${choice._id}/decision`, { decision: "approved" }, { as });
  const term = await addTerm(uni, -40, 60);
  await move(term);
  assert.equal((await confirm(as, await register(uni, who, term))).status, 200);
  const month = term.startDate.toISOString().slice(0, 7);
  const run = await ok(
    "POST",
    "/service-costs/record-month",
    { academicTermId: term._id, month },
    { as },
  );
  assert.deepEqual(run.results, { "meal.recorded": 1 }, JSON.stringify(run));
  assert.equal(await models.StudentAllowancePaymentModel.countDocuments({ enrollmentId: who.enrollment._id }), 0);

  // The invoices are paid; only the 1500.00 of cost sharing is left.
  const invoices = await models.StudentInvoiceModel.find({ studentId: who.student._id });
  const total = money.sum(invoices.map((invoice) => money.toCents(invoice.totals.balance)));
  await pay(as, { studentId: who.student._id, amount: money.toText(total) });
  const application = await graduate(uni, who);
  assert.equal((await certificate(as, application, "temporary_certificate")).status, 200);
  assert.deepEqual((await certificate(as, application, "degree_certificate")).details.reasons, [
    "cost_sharing_unsettled",
  ]);
  await checkLedger(who.student._id);
});

test("a policy may ask for the old debt to be paid before the new program starts", async () => {
  const { uni, who, move } = await twoPrograms({ changeRules: { openDebt: "pay_first" } });
  const { as } = uni;
  assert.equal((await confirm(as, await register(uni, who, uni.terms[1]))).status, 200);
  const next = await addTerm(uni, 30, 100);
  assert.equal((await move(next)).openDebt, "pay_first");
  const registration = await register(uni, who, next);
  const blocked = await confirm(as, registration);
  assert.equal(blocked.status, 409);
  assert.deepEqual(blocked.details.reasons, ["cost_sharing_unpaid"]);

  const account = await accountOf(who.enrollment);
  await pay(as, {
    studentId: who.student._id,
    costSharingAccountId: account._id,
    amount: "1000.00",
  });
  assert.equal((await confirm(as, registration)).status, 409, "a part is not enough");
  await pay(as, {
    studentId: who.student._id,
    costSharingAccountId: account._id,
    amount: "500.00",
  });
  assert.equal((await confirm(as, registration)).status, 200);
  assert.equal(text((await invoicesOf(who, next)).own.totals.total), "10200.00");
  assert.equal(text((await accountOf(who.enrollment)).totals.balance), "0.00");
  await checkLedger(who.student._id);
});

test("a policy change is its own record and leaves the enrollment alone", async () => {
  const { uni, who, askFor, move } = await twoPrograms();
  const next = await addTerm(uni, 30, 100);
  const before = await models.StudentProgramEnrollmentModel.findById(who.enrollment._id).lean();
  const change = await move(next);
  const after = await models.StudentProgramEnrollmentModel.findById(who.enrollment._id).lean();
  assert.deepEqual(after, before);
  assert.equal(change.studentId, String(who.student._id));
  assert.equal(change.fromPolicyCode, "rules");
  assert.equal(change.toPolicyCode, "normal");
  assert.equal(change.exception, "no");
  assert.equal(change.openDebt, "keep_as_debt");

  // The office lists the open requests of all its students, and only its own.
  const other = await addStudent(uni);
  const asked = await askFor(next, "normal", uni.as, { enrollmentId: other.enrollment._id });
  assert.equal(asked.status, 201, JSON.stringify(asked));
  const open = await ok("GET", "/policy-changes?status=submitted", null, { as: uni.as });
  assert.deepEqual(open.map((item) => item._id), [asked.data._id]);
  const stranger = await twoPrograms();
  assert.deepEqual(await ok("GET", "/policy-changes", null, { as: stranger.uni.as }), []);
  assert.equal(
    (await stranger.act(asked.data, "decision", { decision: "approved" })).status,
    404,
  );
});

test("the database keeps one open policy change for each enrollment", async () => {
  const values = {
    tenantId: newId(),
    studentId: newId(),
    enrollmentId: newId(),
    toPolicyCode: "normal",
    academicTermId: newId(),
    effectiveFrom: inDays(30),
    reason: "Request",
  };
  const Model = models.FinancialPolicyChangeRequestModel;
  await Model.create(values);
  await assert.rejects(Model.create(values), { code: 11000 });
  await Model.create({ ...values, status: "approved" });
  await assert.rejects(Model.create({ ...values, status: "approved" }), { code: 11000 });
  await Model.create({ ...values, status: "rejected" });
});

test("the policy names the allowed programs and the last day to ask", async () => {
  const listed = await twoPrograms({ changeRules: { allowedPolicyCodes: ["evening"] } });
  assert.equal(
    (await listed.askFor(await addTerm(listed.uni, 30, 100))).code,
    "target_not_allowed",
  );
  const early = await twoPrograms({
    changeRules: { allowedPolicyCodes: ["normal"], requestDaysBefore: 14 },
  });
  assert.equal((await early.askFor(await addTerm(early.uni, 10, 25))).code, "too_late");
  // Asked for in time; the office may decide after the last day.
  const next = await addTerm(early.uni, 30, 100);
  const { data } = await early.askFor(next);
  await models.AcademicTermModel.updateOne({ _id: next._id }, { startDate: inDays(5) });
  await models.FinancialPolicyChangeRequestModel.updateOne(
    { _id: data._id },
    { requestedAt: inDays(-20) },
  );
  assert.equal((await early.act(data, "decision", { decision: "approved" })).status, 200);
});

test("an exception to the change rules needs a higher approver", async () => {
  const rules = { allowedAt: "not_allowed", requestDaysBefore: 60, openDebt: "pay_first" };
  const strict = await twoPrograms({ changeRules: rules });
  const plea = { exception: "yes", openDebt: "keep_as_debt" };
  const soon = await addTerm(strict.uni, 30, 100);
  assert.equal(
    (await strict.askFor(soon, "normal", strict.uni.as, plea)).code,
    "exception_not_allowed",
  );

  const { uni, who, askFor, act } = await twoPrograms({
    changeRules: { ...rules, exceptionAllowed: "yes" },
  });
  assert.equal((await confirm(uni.as, await register(uni, who, uni.terms[1]))).status, 200);
  const next = await addTerm(uni, 30, 100);
  // Never an exception by accident.
  assert.equal((await askFor(next)).code, "change_not_allowed");
  const asked = await askFor(next, "normal", uni.as, plea);
  assert.equal(asked.status, 201, JSON.stringify(asked));
  assert.equal(asked.data.exception, "yes");
  assert.deepEqual(asked.data.brokenRules, [
    "change_not_allowed",
    "too_late",
    "different_open_debt",
  ]);

  const officer = await addStaff(
    uni.tenantId,
    (await models.PermissionModel.find({ code_name: "manage_cost_sharing" })).map((p) => p._id),
  );
  const refused = await act(asked.data, "decision", { decision: "approved" }, officer);
  assert.equal(refused.status, 403);
  const approved = await act(asked.data, "decision", { decision: "approved" });
  assert.equal(approved.status, 200, JSON.stringify(approved));
  assert.equal(approved.data.openDebt, "keep_as_debt");
  // The old debt does not block, although the policy says pay_first.
  assert.equal((await confirm(uni.as, await register(uni, who, next))).status, 200);
});

test("an exception never moves a student inside a charged term", async () => {
  const { uni, who, askFor } = await twoPrograms({ changeRules: { exceptionAllowed: "yes" } });
  const running = await addTerm(uni, -40, 60);
  assert.equal((await confirm(uni.as, await register(uni, who, running))).status, 200);
  assert.equal(
    (await askFor(running, "normal", uni.as, { exception: "yes" })).code,
    "term_already_charged",
  );
});

test("a request inside the rules is not an exception, but the policy may still want a higher approver", async () => {
  const { uni, askFor, act } = await twoPrograms({ changeRules: { approval: "senior" } });
  const { data } = await askFor(await addTerm(uni, 30, 100), "normal", uni.as, {
    exception: "yes",
  });
  assert.equal(data.exception, "no");
  const officer = await addStaff(
    uni.tenantId,
    (await models.PermissionModel.find({ code_name: "manage_cost_sharing" })).map((p) => p._id),
  );
  assert.equal((await act(data, "decision", { decision: "approved" }, officer)).status, 403);
  assert.equal((await act(data, "decision", { decision: "approved" })).status, 200);
});

test("a later policy version cannot change an approved deal", async () => {
  const { uni, who, move } = await twoPrograms({ changeRules: { openDebt: "keep_as_debt" } });
  const { as } = uni;
  assert.equal((await confirm(as, await register(uni, who, uni.terms[1]))).status, 200);
  const next = await addTerm(uni, 30, 100);
  await move(next);
  const newer = await ok(
    "POST",
    "/policies",
    { previousVersionId: uni.policy._id, changeRules: { openDebt: "pay_first" } },
    { as },
  );
  await ok("POST", `/policies/${newer._id}/publish`, {}, { as });
  assert.equal((await confirm(as, await register(uni, who, next))).status, 200);
});
