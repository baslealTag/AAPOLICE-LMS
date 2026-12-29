const models = require("../../models");
const { toCents, toDecimal, sum } = require("../../utils/money");
const {
  readChoice,
  readId,
  loadOwned,
  inTransaction,
  lockStudent,
  audit,
  numberFor,
} = require("./core");
const { findPolicy } = require("./versions");
const { countedDebts } = require("./invoices");
const costSharing = require("./costSharing");

const { IssuedDocumentModel, CertificateDecisionModel } = models;
const TYPES = ["temporary_certificate", "degree_certificate"];

// Academic eligibility: only the degree audit and the approval, never money.
const isAcademicallyEligible = (application) =>
  application.audit.outcome === "eligible" &&
  ["approved", "conferred"].includes(application.status);

const payableOf = async (ctx, session, policy, enrollment) => {
  const invoices = await models.StudentInvoiceModel.find(
    countedDebts(ctx, policy, {
      studentId: enrollment.studentId,
      enrollmentId: enrollment._id,
    }),
  ).session(session);
  return sum(invoices.map((invoice) => toCents(invoice.totals.balance)));
};
const debtsOf = (policy, debtPolicy, payable, shared) => [
  {
    name: "payable",
    balance: payable,
    rule: policy.certificateRules.payableDebt,
    transcript: policy.certificateRules.officialTranscript,
  },
  {
    name: "cost_sharing",
    balance: shared,
    rule: debtPolicy.certificateRules.costSharingDebt,
    transcript: debtPolicy.certificateRules.officialTranscript,
  },
];

const reasonsFor = (type, { academic, unposted, debts }) => {
  const reasons = [];
  if (!academic) reasons.push("not_academically_eligible");
  if (unposted) reasons.push("allowance_not_finished");
  const open = debts.filter((debt) => debt.balance > 0n && debt.rule !== "ignore");
  if (type === "degree_certificate") {
    reasons.push(...open.map((debt) => `${debt.name}_unsettled`));
  } else {
    reasons.push(
      ...open
        .filter((debt) => debt.rule === "block")
        .map((debt) => `${debt.name}_blocks_certificates`),
    );
    if (!open.length) reasons.push("final_certificate_available");
  }
  return reasons;
};

const currentCertificate = (ctx, session, application, type) =>
  IssuedDocumentModel.findOne({
    tenantId: ctx.tenantId,
    "certificate.graduationApplicationId": application._id,
    documentType: type,
    status: "current",
  }).session(session);

const createDocument = async (ctx, session, { application, type, policy, student }) => {
  const program = await models.ProgramModel.findOne({
    _id: application.awardProgramId,
    tenantId: ctx.tenantId,
  }).session(session);
  const person = await models.PersonModel.findById(student.personId).session(session);
  const issuedAt = new Date();
  const months = policy.certificateRules.temporaryValidityMonths;
  let validUntil;
  if (type === "temporary_certificate" && months) {
    validUntil = new Date(issuedAt);
    validUntil.setUTCMonth(validUntil.getUTCMonth() + months);
  }
  const final = type === "degree_certificate";
  const temporary =
    final && (await currentCertificate(ctx, session, application, "temporary_certificate"));
  if (temporary) {
    temporary.status = "superseded";
    await temporary.save({ session });
  }
  const { conferral } = application;
  const document = new IssuedDocumentModel({
    tenantId: ctx.tenantId,
    documentType: type,
    personId: student.personId,
    studentId: student._id,
    programEnrollmentId: application.enrollmentId,
    replacesId: temporary?._id,
    certificate: {
      graduationApplicationId: application._id,
      certificateName: application.certificateName?.en
        ? application.certificateName
        : person?.name,
      programName: program?.name,
      awardTitle: conferral.awardTitle?.en ? conferral.awardTitle : program?.awardTitle,
      distinction: conferral.distinction,
      conferredAt: conferral.conferredAt,
      validUntil,
    },
    issuedBy: ctx.userId,
    requestedBy: ctx.userId,
    createdBy: ctx.userId,
    issuedAt,
  });
  document.documentNumber = numberFor(final ? "DEG" : "TMP", document._id, issuedAt);
  await document.save({ session });
  conferral[final ? "certificateDocumentId" : "temporaryCertificateDocumentId"] =
    document._id;
  await application.save({ session });
  return document;
};

// Decides and, when allowed, issues a certificate. Every new decision is kept,
// refusals included. The PDF and QR code are made later by the document service.
const issueCertificate = (ctx, applicationId, body) => {
  const type = readChoice(body?.certificateType, TYPES, "certificateType");
  return inTransaction(async (session) => {
    const application = await loadOwned(
      ctx,
      "GraduationApplicationModel",
      applicationId,
      session,
    );
    const student = await lockStudent(ctx, application.studentId, session);
    const existing = await currentCertificate(ctx, session, application, type);
    if (existing) {
      const decision = await CertificateDecisionModel.findOne({
        tenantId: ctx.tenantId,
        issuedDocumentId: existing._id,
      }).session(session);
      return { issued: true, document: existing, decision };
    }

    const enrollment = await loadOwned(
      ctx,
      "StudentProgramEnrollmentModel",
      application.enrollmentId,
      session,
    );
    const term =
      application.graduationTermId &&
      (await models.AcademicTermModel.findOne({
        _id: application.graduationTermId,
        tenantId: ctx.tenantId,
      }).session(session));
    const policy = await findPolicy(ctx, {
      enrollment,
      academicYearId: term?.academicYearId,
      date: new Date(),
      session,
    });
    const academic = isAcademicallyEligible(application);

    const owner = { tenantId: ctx.tenantId, enrollmentId: enrollment._id };
    let account = await models.StudentCostSharingAccountModel.findOne({
      ...owner,
      status: { $ne: "cancelled" },
    }).session(session);
    if (academic && account?.status === "accruing") {
      account = await costSharing.end(
        ctx,
        session,
        account,
        "graduated",
        application.conferral.conferredAt || new Date(),
      );
    }
    const payable = await payableOf(ctx, session, policy, enrollment);
    const shared = account ? toCents(account.totals.balance) : 0n;
    const debtPolicy = await costSharing.debtPolicyOf(ctx, session, account, policy);
    const reasons = reasonsFor(type, {
      academic,
      unposted: await models.StudentServiceCostModel.exists({
        ...owner,
        status: "pending",
      }).session(session),
      debts: debtsOf(policy, debtPolicy, payable, shared),
    });

    const document = reasons.length
      ? null
      : await createDocument(ctx, session, { application, type, policy, student });
    const [decision] = await CertificateDecisionModel.create(
      [
        {
          tenantId: ctx.tenantId,
          studentId: student._id,
          enrollmentId: enrollment._id,
          graduationApplicationId: application._id,
          certificateType: type,
          financialPolicyVersionId: policy._id,
          academicEligibility: academic ? "eligible" : "not_eligible",
          payableBalance: toDecimal(payable),
          costSharingBalance: toDecimal(shared),
          outcome: document ? "approved" : "refused",
          reasons,
          issuedDocumentId: document?._id,
          decidedBy: ctx.userId,
          createdBy: ctx.userId,
        },
      ],
      { session },
    );
    await audit(ctx, session, {
      action: `issue_${type}`,
      entityType: "GraduationApplicationModel",
      entityId: application._id,
      outcome: document ? "success" : "denied",
      reason: reasons.join(", ") || undefined,
      details: {
        certificateDecisionId: decision._id,
        financialPolicyVersionId: policy._id,
      },
    });
    return { issued: Boolean(document), document, decision };
  });
};

// May a transcript be given? The document service must ask this before it
// issues one. Shows the answer without changing anything.
const checkTranscript = async (ctx, enrollmentId, query) => {
  const copyType = readChoice(query?.copyType, ["official", "student_copy"], "copyType");
  const enrollment = await loadOwned(
    ctx,
    "StudentProgramEnrollmentModel",
    readId(enrollmentId, "id"),
  );
  const policy = await findPolicy(ctx, { enrollment, date: new Date() });
  const account = await models.StudentCostSharingAccountModel.findOne({
    tenantId: ctx.tenantId,
    enrollmentId: enrollment._id,
    status: { $ne: "cancelled" },
  });
  const payable = await payableOf(ctx, null, policy, enrollment);
  const shared = account ? toCents(account.totals.balance) : 0n;
  const debtPolicy = await costSharing.debtPolicyOf(ctx, null, account, policy);
  const reasons = debtsOf(policy, debtPolicy, payable, shared)
    .filter(
      (debt) =>
        copyType === "official" &&
        debt.transcript === "requires_settlement" &&
        debt.balance > 0n &&
        debt.rule !== "ignore",
    )
    .map((debt) => `${debt.name}_unsettled`);
  return {
    allowed: !reasons.length,
    reasons,
    payableBalance: toDecimal(payable),
    costSharingBalance: toDecimal(shared),
    financialPolicyVersionId: policy._id,
  };
};

module.exports = { issueCertificate, checkTranscript };
