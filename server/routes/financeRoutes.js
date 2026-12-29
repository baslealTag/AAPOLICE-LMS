const express = require("express");
const { tenantContext, requirePermission: may } = require("../middlewares/tenantPermission");
const controller = require("../controllers/FinanceController/FinanceController");
const records = require("../services/Finance/records");

const router = express.Router();
router.use(tenantContext);

// Rules and prices, both versioned.
for (const [path, handlers, manage, publish] of [
  [
    "/policies",
    controller.policies,
    "manage_financial_policies",
    "publish_financial_policies",
  ],
  [
    "/fee-schedules",
    controller.feeSchedules,
    "manage_fee_schedules",
    "publish_fee_schedules",
  ],
]) {
  router.get(path, may("view_finance"), handlers.list);
  router.get(`${path}/:id`, may("view_finance"), handlers.get);
  router.post(path, may(manage), handlers.create);
  router.patch(`${path}/:id`, may(manage), handlers.update);
  router.post(`${path}/:id/publish`, may(publish), handlers.publish);
  router.post(`${path}/:id/retire`, may(publish), handlers.retire);
}

for (const name of records.names) {
  router.get(`/${name}`, may("view_finance"), controller.listRecords(name));
  router.get(`/${name}/:id`, may("view_finance"), controller.getRecord(name));
}

// Term registration.
router.get(
  "/term-registrations/:id/eligibility",
  may("view_finance"),
  controller.checkEligibility,
);
router.post(
  "/term-registrations/:id/charges",
  may("issue_invoices"),
  controller.updateCharges,
);
router.post(
  "/term-registrations/:id/confirm",
  may("confirm_term_registrations"),
  controller.confirmRegistration,
);

// Invoices and payments.
router.post("/invoices/:id/void", may("issue_invoices"), controller.voidInvoice);
router.post("/payments", may("record_payments"), controller.recordPayment);
router.post("/payments/:id/confirm", may("confirm_payments"), controller.confirmPayment);
router.post(
  "/payments/:id/reverse",
  may("reverse_financial_records"),
  controller.reversePayment,
);

router.post("/payments/:id/allocate", may("confirm_payments"), controller.allocatePayment);

// Sponsors.
router.post("/sponsors", may("manage_sponsors"), controller.createSponsor);
router.patch("/sponsors/:id", may("manage_sponsors"), controller.updateSponsor);
router.get("/sponsors/:id/statement", may("view_finance"), controller.sponsorStatement);
router.post("/sponsorships", may("manage_sponsors"), controller.submitSponsorships);
router.post(
  "/sponsorships/decision",
  may("approve_sponsorships"),
  controller.decideSponsorships,
);
router.post("/sponsorships/:id/end", may("approve_sponsorships"), controller.endSponsorship);

// Moving a student to another fee program, from a new term or year.
router.get(
  "/enrollments/:id/policy-changes",
  may("view_finance"),
  controller.listPolicyChanges,
);
router.post(
  "/enrollments/:id/policy-changes",
  may("manage_cost_sharing"),
  controller.submitPolicyChange,
);
router.post(
  "/enrollments/:id/policy-changes/:changeId/decision",
  may("manage_cost_sharing"),
  controller.decidePolicyChange,
);
router.post(
  "/enrollments/:id/policy-changes/:changeId/cancel",
  may("manage_cost_sharing"),
  controller.cancelPolicyChange,
);

// Cost sharing.
router.post(
  "/cost-sharing-accounts",
  may("manage_cost_sharing"),
  controller.submitAgreement,
);
router.post(
  "/cost-sharing-accounts/:id/agreement-decision",
  may("manage_cost_sharing"),
  controller.decideAgreement,
);
router.post(
  "/cost-sharing-accounts/:id/end-study",
  may("manage_cost_sharing"),
  controller.endStudy,
);
router.post(
  "/cost-sharing-accounts/:id/entries",
  may("adjust_cost_sharing"),
  controller.addEntry,
);
router.post(
  "/ledger/:id/reverse",
  may("reverse_financial_records"),
  controller.reverseEntry,
);

// Meals, dormitory and allowances.
router.post("/service-choices", may("record_student_services"), controller.submitChoice);
router.post(
  "/service-choices/:id/decision",
  may("record_student_services"),
  controller.decideChoice,
);
router.post(
  "/service-costs/record-month",
  may("record_student_services"),
  controller.recordMonth,
);
router.post(
  "/service-costs/:id/reverse",
  may("reverse_financial_records"),
  controller.reverseCost,
);
for (const step of ["approve", "pay", "fail", "cancel"]) {
  router.post(
    `/allowances/:id/${step}`,
    may("approve_allowances"),
    controller.changeAllowance(step),
  );
}

// Certificates and transcripts.
router.get(
  "/enrollments/:id/transcript-clearance",
  may("view_finance"),
  controller.checkTranscript,
);
router.post(
  "/graduation-applications/:id/certificates",
  may("issue_certificates"),
  controller.issueCertificate,
);

module.exports = router;
