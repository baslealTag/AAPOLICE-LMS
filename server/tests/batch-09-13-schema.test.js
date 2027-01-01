const { test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const models = require("../models");

const name = { en: "Example", am: "ምሳሌ" };
const newId = () => new mongoose.Types.ObjectId();

const batchModels = [
  "GradeReportSubmissionModel",
  "GradeChangeRequestModel",
  "StudentHoldModel",
  "AcademicCreditRecognitionModel",
  "StudentAcademicStandingModel",
  "DisciplinaryCaseModel",
  "ReadmissionRequestModel",
  "GraduationApplicationModel",
  "TranscriptFormatVersionModel",
  "DocumentIssuanceRequestModel",
  "IssuedDocumentRenderModel",
  "FeeScheduleVersionModel",
  "StudentInvoiceModel",
  "PaymentModel",
  "StudentAccountTransactionModel",
  "HousingRoomModel",
  "HousingApplicationModel",
  "HousingAllocationModel",
  "StudentServiceRequestModel",
];

const hasIndex = (model, expectedKeys, check = () => true) =>
  model.schema
    .indexes()
    .some(
      ([keys, options]) =>
        JSON.stringify(keys) === JSON.stringify(expectedKeys) && check(options),
    );

test("batches 9-13 register 19 models with project conventions", () => {
  assert.equal(Object.keys(models).length, 114);
  const modelNames = [
    ...batchModels,
    "IssuedDocumentModel",
    "CourseResultModel",
  ];
  for (const modelName of modelNames) {
    const model = models[modelName];
    assert.ok(model, modelName);
    assert.equal(model.schema.options.timestamps, true, modelName);
    assert.equal(model.schema.options.optimisticConcurrency, true, modelName);
    assert.equal(model.schema.path("updatedBy"), undefined, modelName);
    if (batchModels.includes(modelName)) {
      assert.equal(
        model.schema.path("tenantId").options.required,
        true,
        modelName,
      );
    }
    const inspect = (schema) =>
      schema.eachPath((key, field) => {
        if (field.schema) inspect(field.schema);
        const ref = field.options.ref || field.caster?.options?.ref;
        if (ref) assert.ok(models[ref], `${modelName}.${key} -> ${ref}`);
        if (key === "subjectType") {
          for (const value of field.enumValues) {
            assert.ok(models[value], `${modelName}.${key} -> ${value}`);
          }
        }
        if (key === "status" || key.endsWith(".status")) {
          assert.ok(field.enumValues.length > 0, `${modelName}.${key}`);
        }
      });
    inspect(model.schema);
  }
});

test("grade approval allows one live sheet and one open change per grade", () => {
  assert.ok(
    hasIndex(
      models.GradeReportSubmissionModel,
      { tenantId: 1, courseOfferingId: 1, submissionType: 1 },
      (options) =>
        options.unique &&
        options.partialFilterExpression.submissionType === "regular",
    ),
  );
  // Regular and supplementary sheets each count their attempts from 1.
  assert.ok(
    hasIndex(
      models.GradeReportSubmissionModel,
      { tenantId: 1, courseOfferingId: 1, submissionType: 1, attemptNumber: 1 },
      (options) => options.unique,
    ),
  );
  assert.ok(
    hasIndex(
      models.GradeChangeRequestModel,
      { tenantId: 1, studentCourseRegistrationId: 1 },
      (options) =>
        options.unique && options.partialFilterExpression.open === "yes",
    ),
  );
  assert.equal(
    models.CourseResultModel.schema.path("gradeChangeRequestId").options.ref,
    "GradeChangeRequestModel",
  );
});

test("a grade sheet, even a draft, needs its section, term, unit and instructor", async () => {
  const Model = models.GradeReportSubmissionModel;
  const context = {
    courseOfferingId: newId(),
    academicTermId: newId(),
    offeringUnitId: newId(),
    teachingAssignmentId: newId(),
  };
  const { errors } = new Model({ tenantId: newId() }).validateSync();
  assert.deepEqual(Object.keys(errors).sort(), Object.keys(context).sort());
  await new Model({ tenantId: newId(), ...context }).validate();
});

test("a grade change, even a draft, names its type, sender and grade", async () => {
  const Model = models.GradeChangeRequestModel;
  const context = {
    requestType: "student_appeal",
    requestedBy: newId(),
    courseResultId: newId(),
    studentCourseRegistrationId: newId(),
    studentId: newId(),
    courseOfferingId: newId(),
    academicTermId: newId(),
  };
  const { errors } = new Model({ tenantId: newId() }).validateSync();
  assert.deepEqual(Object.keys(errors).sort(), Object.keys(context).sort());
  await new Model({ tenantId: newId(), ...context }).validate();
});

// The paths a fee schedule is refused for, sorted.
const feeErrors = (values) =>
  Object.keys(
    new models.FeeScheduleVersionModel({
      tenantId: newId(),
      code: "evening_bsc",
      name,
      ...values,
    }).validateSync()?.errors || {},
  ).sort();

test("a price list has a code and complete prices, but may cover everyone", () => {
  assert.deepEqual(feeErrors({}), []);
  assert.deepEqual(feeErrors({ code: undefined }), ["code"]);
  assert.deepEqual(feeErrors({ items: [{ name }] }), [
    "items.0.amount",
    "items.0.category",
    "items.0.chargeBasis",
  ]);
  assert.deepEqual(
    feeErrors({ installmentPlan: [{}], refundRules: [{}] }),
    [
      "installmentPlan.0.dueDaysAfterIssue",
      "installmentPlan.0.percent",
      "installmentPlan.0.sequence",
      "refundRules.0.refundPercent",
      "refundRules.0.withdrawnWithinDays",
    ],
  );
  assert.deepEqual(
    feeErrors({
      installmentPlan: [{ sequence: 0, percent: 109, dueDaysAfterIssue: -1 }],
    }).length,
    3,
  );
});

test("fees may be free but never negative", () => {
  const item = { name, category: "tuition", chargeBasis: "per_credit" };
  const fees = (amount, repeatAmount) =>
    feeErrors({ items: [{ ...item, amount, repeatAmount }] });
  assert.deepEqual(fees("450.10"), []);
  assert.deepEqual(fees("0", null), []);
  assert.deepEqual(fees("-0.01", "-5"), [
    "items.0.amount",
    "items.0.repeatAmount",
  ]);
  const late = (amount) =>
    new models.FeeScheduleVersionModel({
      tenantId: newId(),
      code: "evening_bsc",
      name,
      lateFee: { mode: "fixed", amount },
    }).validateSync();
  assert.equal(late("50"), undefined);
  assert.ok(late("-50").errors["lateFee.amount"]);
});

test("only later price list versions name the one before", () => {
  assert.deepEqual(feeErrors({ version: 2 }), ["previousVersionId"]);
  assert.deepEqual(feeErrors({ version: 2, previousVersionId: newId() }), []);
  assert.deepEqual(feeErrors({ previousVersionId: newId() }), [
    "previousVersionId",
  ]);
});

test("an invoice line names its fee item, except for a late fee", () => {
  const errors = (subjectType) =>
    Object.keys(
      new models.StudentInvoiceModel({
        tenantId: newId(),
        feeScheduleVersionId: newId(),
        source: subjectType && { subjectType, subjectId: newId() },
        lines: [{ category: "tuition" }],
      }).validateSync()?.errors || {},
    );
  assert.ok(errors().includes("lines.0.feeItemId"));
  assert.ok(errors("StudentTermRegistrationModel").includes("lines.0.feeItemId"));
  assert.ok(!errors("StudentInvoiceModel").includes("lines.0.feeItemId"));
});

test("an invoice discount is never negative", () => {
  const errors = (amount) =>
    Object.keys(
      new models.StudentInvoiceModel({
        tenantId: newId(),
        personId: newId(),
        feeScheduleVersionId: newId(),
        discounts: [{ type: "scholarship", amount }],
        totals: { discount: amount },
      }).validateSync()?.errors || {},
    );
  assert.deepEqual(errors("2000.00"), []);
  assert.deepEqual(errors("0"), []);
  const refused = errors("-1");
  assert.ok(refused.includes("discounts.0.amount"));
  assert.ok(refused.includes("totals.discount"));
});

test("holds name blocked services and keep internal notes hidden", () => {
  const { schema } = models.StudentHoldModel;
  assert.equal(schema.path("internalNote").options.select, false);
  const error = new models.StudentHoldModel({
    tenantId: newId(),
    blockedServices: ["everything"],
  }).validateSync();
  assert.ok(error);
  assert.equal(schema.path("status").enumValues.includes("expired"), false);
});

test("credit recognition lines are decided separately and skip GPA by default", async () => {
  const recognition = new models.AcademicCreditRecognitionModel({
    tenantId: newId(),
    recognitionType: "external_transfer",
    lines: [
      {
        requirementId: newId(),
        sourceCourses: [{ code: "MATH101", name, credits: 3 }],
        recognizedCredits: 3,
      },
    ],
  });
  await recognition.validate();
  assert.ok(recognition.lines[0]._id);
  assert.equal(recognition.lines[0].decision, "pending");
  assert.equal(recognition.lines[0].countsTowardGpa, "no");
});

test("standing separates the policy recommendation from the decision", () => {
  const standing = new models.StudentAcademicStandingModel({
    tenantId: newId(),
  });
  assert.equal(standing.recommendation.outcome, "undetermined");
  assert.equal(standing.decision.outcome, undefined);
  assert.equal(standing.termTotals.gpa, null);
  assert.equal(standing.progression.outcome, "not_evaluated");
});

test("a suspension says how long, never in which term the student returns", async () => {
  const Model = models.StudentAcademicStandingModel;
  assert.equal(Model.schema.path("decision").schema.path("returnTermId"), undefined);
  const suspended = (decision) =>
    new Model({ tenantId: newId(), decision: { outcome: "suspended", ...decision } });
  await suspended({ minimumTermsOut: 1 }).validate();
  await assert.rejects(suspended({}).validate(), /minimumTermsOut/);
  await assert.rejects(suspended({ minimumTermsOut: 0 }).validate(), /minimumTermsOut/);
  // Other outcomes need no waiting time.
  await new Model({ tenantId: newId(), decision: { outcome: "probation" } }).validate();
});

test("the academic policy holds the readmission rules", () => {
  const empty = new models.AcademicPolicyVersionModel({ tenantId: newId(), name });
  assert.equal(empty.readmissionRules.exceptionAllowed, "no");
  assert.equal(empty.readmissionRules.maximumReadmissions, undefined);
  const { readmissionRules } = new models.AcademicPolicyVersionModel({
    tenantId: newId(),
    name,
    readmissionRules: {
      minimumTermsOut: 1,
      maximumReadmissions: 1,
      cgpaRules: [
        { minimumCompletedTerms: 1, minimumCgpa: 1 },
        { minimumCompletedTerms: 3, minimumCgpa: 1.75 },
      ],
    },
  });
  assert.equal(readmissionRules.cgpaRules[1].minimumCgpa, 1.75);
});

test("a readmission names its return term, its suspension and the courses to repeat", async () => {
  const values = {
    tenantId: newId(),
    studentId: newId(),
    enrollmentId: newId(),
    basis: "suspension",
    standingId: newId(),
    returnTermId: newId(),
    coursesToRepeat: [{ courseId: newId(), courseResultId: newId() }],
  };
  const Model = models.ReadmissionRequestModel;
  const request = new Model(values);
  await request.validate();
  assert.equal(request.status, "submitted");
  assert.equal(request.open, "yes");
  assert.equal(request.exception, "no");
  assert.equal(request.courseCheck.outcome, "not_checked");
  for (const field of ["returnTermId", "standingId", "enrollmentId", "studentId", "basis"]) {
    await assert.rejects(new Model({ ...values, [field]: undefined }).validate(), new RegExp(field));
  }
  await assert.rejects(new Model({ ...values, coursesToRepeat: [{}] }).validate(), /courseId/);
  // Somebody who left by choice has no suspension to answer.
  await new Model({ ...values, basis: "withdrawal", standingId: undefined }).validate();
});

test("one open readmission per enrollment, and one approved per suspension", () => {
  const Model = models.ReadmissionRequestModel;
  assert.ok(
    hasIndex(
      Model,
      { tenantId: 1, enrollmentId: 1 },
      (options) => options.unique && options.partialFilterExpression.open === "yes",
    ),
  );
  assert.ok(
    hasIndex(
      Model,
      { tenantId: 1, standingId: 1 },
      (options) => options.unique && options.partialFilterExpression.status === "approved",
    ),
  );
});

test("a disciplinary suspension says how long and from when, without a return term", async () => {
  const Model = models.DisciplinaryCaseModel;
  const values = { tenantId: newId(), studentId: newId(), category: "cheating" };
  const decided = (decision) => new Model({ ...values, status: "decided", decision });
  const suspension = {
    outcome: "suspended",
    minimumTermsOut: 4,
    termId: newId(),
    termCounts: "yes",
  };
  const reported = new Model(values);
  await reported.validate();
  assert.equal(reported.status, "reported");
  assert.equal(reported.decision.outcome, undefined);
  await decided(suspension).validate();
  for (const field of ["minimumTermsOut", "termId", "termCounts"]) {
    await assert.rejects(
      decided({ ...suspension, [field]: undefined }).validate(),
      new RegExp(field),
    );
  }
  await assert.rejects(decided({ ...suspension, minimumTermsOut: 0 }).validate(), /minimumTermsOut/);
  // The other outcomes have no waiting time.
  for (const outcome of ["no_violation", "warning", "expelled"]) {
    await decided({ outcome }).validate();
  }
  await assert.rejects(new Model({ ...values, studentId: undefined }).validate(), /studentId/);
});

test("an appeal keeps the decision it replaced, and staff notes stay hidden", async () => {
  const Model = models.DisciplinaryCaseModel;
  const appealed = new Model({
    tenantId: newId(),
    studentId: newId(),
    category: "cheating",
    decision: { outcome: "warning" },
    appeal: {
      outcome: "changed",
      previousDecision: { outcome: "suspended", minimumTermsOut: 4 },
    },
  });
  await appealed.validate();
  assert.equal(appealed.decision.outcome, "warning");
  assert.equal(appealed.appeal.previousDecision.minimumTermsOut, 4);
  assert.equal(Model.schema.path("internalNote").options.select, false);
});

test("a committee can order community service without suspending the student", async () => {
  const Model = models.DisciplinaryCaseModel;
  const values = { tenantId: newId(), studentId: newId(), category: "property_damage" };
  const decided = (decision, rest) => new Model({ ...values, decision, ...rest });
  const communityService = { task: name, hours: 40, dueAt: new Date("2027-01-30") };
  await decided({ outcome: "community_service", communityService }).validate();
  // It can also come on top of a suspension.
  await decided({
    outcome: "suspended",
    minimumTermsOut: 1,
    termId: newId(),
    termCounts: "yes",
    communityService,
  }).validate();
  await assert.rejects(decided({ outcome: "community_service" }).validate(), /communityService/);
  for (const field of ["task", "hours", "dueAt"]) {
    await assert.rejects(
      decided({
        outcome: "community_service",
        communityService: { ...communityService, [field]: undefined },
      }).validate(),
      new RegExp(`communityService.${field}`),
    );
  }
  await assert.rejects(
    decided({
      outcome: "community_service",
      communityService: { ...communityService, hours: 0 },
    }).validate(),
    /hours/,
  );
});

test("work done is kept apart from the decision, and unfinished work opens a linked case", async () => {
  const Model = models.DisciplinaryCaseModel;
  const values = { tenantId: newId(), studentId: newId(), category: "property_damage" };
  assert.equal(new Model(values).communityServiceProgress, undefined);
  const working = new Model({ ...values, communityServiceProgress: { hoursDone: 12 } });
  await working.validate();
  assert.equal(working.communityServiceProgress.status, "pending");
  await assert.rejects(
    new Model({ ...values, communityServiceProgress: { hoursDone: -1 } }).validate(),
    /hoursDone/,
  );
  await new Model({
    ...values,
    category: "community_service_not_done",
    previousCaseId: newId(),
  }).validate();
  await assert.rejects(
    new Model({ ...values, category: "community_service_not_done" }).validate(),
    /previousCaseId/,
  );
  // An appeal that replaces the work with a warning keeps the old order.
  const changed = new Model({
    ...values,
    decision: { outcome: "warning" },
    appeal: {
      outcome: "changed",
      previousDecision: {
        outcome: "community_service",
        communityService: { task: name, hours: 40, dueAt: new Date() },
      },
    },
  });
  await changed.validate();
  assert.equal(changed.appeal.previousDecision.communityService.hours, 40);
});

test("a student returns from a disciplinary suspension by naming the case", async () => {
  const Model = models.ReadmissionRequestModel;
  const values = {
    tenantId: newId(),
    studentId: newId(),
    enrollmentId: newId(),
    basis: "disciplinary",
    disciplinaryCaseId: newId(),
    returnTermId: newId(),
  };
  // No standing: this suspension is not about grades.
  await new Model(values).validate();
  await assert.rejects(
    new Model({ ...values, disciplinaryCaseId: undefined }).validate(),
    /disciplinaryCaseId/,
  );
  // One case can suspend several programs; each one is reopened once.
  assert.ok(
    hasIndex(
      Model,
      { tenantId: 1, disciplinaryCaseId: 1, enrollmentId: 1 },
      (options) => options.unique && options.partialFilterExpression.status === "approved",
    ),
  );
});

test("a hold can name the disciplinary case that caused it", () => {
  assert.ok(
    models.StudentHoldModel.schema
      .path("source")
      .schema.path("subjectType")
      .enumValues.includes("DisciplinaryCaseModel"),
  );
});

test("readmission has its own model and is no longer a general service request", () => {
  assert.ok(
    !models.StudentServiceRequestModel.schema
      .path("serviceType")
      .enumValues.includes("readmission"),
  );
});

test("graduation keeps audit, clearances and conferral apart", async () => {
  const application = new models.GraduationApplicationModel({
    tenantId: newId(),
    clearances: [{ clearanceType: "library" }],
  });
  await application.validate();
  assert.equal(application.audit.outcome, "not_evaluated");
  assert.equal(application.clearances[0].status, "pending");
  assert.equal(application.conferral.conferredAt, undefined);
});

test("transcripts extend IssuedDocument and keep every render", async () => {
  const document = new models.IssuedDocumentModel({
    tenantId: newId(),
    documentType: "cumulative_transcript",
    transcript: {
      terms: [
        {
          sequence: 1,
          termName: name,
          courses: [{ courseCode: "MATH201", courseName: name, credits: 3 }],
        },
      ],
    },
  });
  await document.validate();
  assert.equal(document.transcript.terms[0].courses[0].credits, 3);
  assert.equal(new models.IssuedDocumentModel({}).transcript, undefined);
  assert.ok(
    hasIndex(
      models.IssuedDocumentRenderModel,
      { tenantId: 1, issuedDocumentId: 1, renderNumber: 1 },
      (options) => options.unique,
    ),
  );
});

// The paths a record is refused for, sorted.
const refusedPaths = (Model, values) =>
  Object.keys(
    new Model({ tenantId: newId(), ...values }).validateSync()?.errors || {},
  ).sort();

test("a document request, even a draft, names its student, program, type and sender", () => {
  const Model = models.DocumentIssuanceRequestModel;
  const context = {
    studentId: newId(),
    enrollmentId: newId(),
    documentType: "cumulative_transcript",
    requestedBy: newId(),
  };
  assert.deepEqual(refusedPaths(Model, {}), Object.keys(context).sort());
  assert.deepEqual(refusedPaths(Model, context), []);
  for (const copies of [0, -1, 1.5]) {
    assert.deepEqual(refusedPaths(Model, { ...context, copies }), ["copies"]);
  }
  // Only a certificate names the graduation it is for.
  for (const documentType of ["temporary_certificate", "Degree_Certificate"]) {
    assert.deepEqual(refusedPaths(Model, { ...context, documentType }), [
      "graduationApplicationId",
    ]);
    assert.deepEqual(
      refusedPaths(Model, {
        ...context,
        documentType,
        graduationApplicationId: newId(),
      }),
      [],
    );
  }
});

test("a completed render has its file, hash, fingerprint and date", () => {
  const Model = models.IssuedDocumentRenderModel;
  const context = { issuedDocumentId: newId(), renderNumber: 1 };
  assert.deepEqual(refusedPaths(Model, {}), ["issuedDocumentId", "renderNumber"]);
  assert.deepEqual(refusedPaths(Model, { ...context, renderNumber: 0 }), [
    "renderNumber",
  ]);
  for (const status of ["pending", "failed"]) {
    assert.deepEqual(refusedPaths(Model, { ...context, status }), []);
  }
  assert.deepEqual(refusedPaths(Model, { ...context, status: "completed" }), [
    "contentFingerprint",
    "documentHash",
    "filePath",
    "renderedAt",
  ]);
});

test("a render can be finished or retried, but never changed once completed", async (t) => {
  const Model = models.IssuedDocumentRenderModel;
  // No database: only the write itself is replaced, the hooks still run.
  t.mock.method(Model.collection, "updateOne", async () => ({
    matchedCount: 1,
    modifiedCount: 1,
  }));
  t.mock.method(Model.collection, "findOne", async () => ({ _id: newId() }));
  const stored = (values) =>
    Model.hydrate({
      _id: newId(),
      __v: 0,
      tenantId: newId(),
      issuedDocumentId: newId(),
      renderNumber: 1,
      ...values,
    });
  const file = {
    contentFingerprint: "f1c9",
    filePath: "private/1.pdf",
    documentHash: "aa01",
    renderedAt: new Date(),
  };
  const refused = /cannot be changed or deleted/;

  const render = stored({ status: "pending" });
  await render.set({ status: "failed", lastError: "timeout" }).save();
  await render.set({ status: "completed", ...file }).save();
  await assert.rejects(render.set({ documentHash: "x" }).save(), refused);

  const completed = stored({ status: "completed", ...file });
  await assert.rejects(completed.set({ status: "pending" }).save(), refused);
  await assert.rejects(completed.deleteOne(), refused);
  // A record loaded without its status is not known to be open.
  const partial = Model.hydrate({ _id: newId(), renderNumber: 1 }, { renderNumber: 1 });
  await assert.rejects(partial.set({ renderNumber: 2 }).save(), refused);
  await assert.rejects(Model.updateOne({}, { filePath: "x" }), refused);
  await assert.rejects(Model.deleteMany({}), refused);
});

test("a transcript format has a code, a version chain and a printable layout", () => {
  const errors = (values) =>
    refusedPaths(models.TranscriptFormatVersionModel, {
      code: "bsc_transcript",
      name,
      ...values,
    });
  assert.deepEqual(errors({}), []);
  assert.deepEqual(errors({ code: undefined }), ["code"]);
  assert.deepEqual(errors({ version: 2 }), ["previousVersionId"]);
  assert.deepEqual(errors({ version: 2, previousVersionId: newId() }), []);
  assert.deepEqual(errors({ previousVersionId: newId() }), ["previousVersionId"]);
  assert.deepEqual(errors({ page: { bodyColumns: 2 } }), []);
  for (const bodyColumns of [0, 1.5, 3]) {
    assert.ok(errors({ page: { bodyColumns } }).includes("page.bodyColumns"));
  }
  assert.deepEqual(
    errors({
      columns: [{ label: name }],
      signatureBlocks: [{ officialTitle: name }],
    }),
    ["columns.0.field", "columns.0.sequence", "signatureBlocks.0.sequence"],
  );
  const column = { field: "grade", label: name, sequence: 1 };
  assert.deepEqual(errors({ columns: [{ ...column, widthPercent: 10 }] }), []);
  assert.deepEqual(errors({ columns: [{ ...column, widthPercent: 101 }] }), [
    "columns.0.widthPercent",
  ]);
});

test("money is stored exactly as Decimal128", async () => {
  const invoice = new models.StudentInvoiceModel({
    tenantId: newId(),
    personId: newId(),
    feeScheduleVersionId: newId(),
    lines: [
      {
        feeItemId: newId(),
        quantity: 3,
        unitAmount: "450.10",
        amount: "1350.30",
      },
    ],
  });
  await invoice.validate();
  assert.equal(invoice.lines[0].amount.toString(), "1350.30");
  assert.equal(invoice.totals.balance.toString(), "0");
  assert.equal(invoice.currency, "ETB");
  for (const [model, path] of [
    ["PaymentModel", "amount"],
    ["StudentAccountTransactionModel", "amount"],
    ["StudentAccountTransactionModel", "balanceAfter"],
  ]) {
    assert.equal(models[model].schema.path(path).instance, "Decimal128", path);
  }
});

test("a provider transaction is used once and a ledger line reversed once", () => {
  assert.ok(
    hasIndex(
      models.PaymentModel,
      { tenantId: 1, provider: 1, providerReference: 1 },
      (options) =>
        options.unique && options.partialFilterExpression.current === "yes",
    ),
  );
  assert.ok(
    hasIndex(
      models.StudentAccountTransactionModel,
      { tenantId: 1, reversesTransactionId: 1 },
      (options) => options.unique,
    ),
  );
});

test("a bed and a student each have one live allocation per period", () => {
  for (const owner of ["bedId", "studentId"]) {
    assert.ok(
      hasIndex(
        models.HousingAllocationModel,
        { tenantId: 1, [owner]: 1, academicYearId: 1, academicTermId: 1 },
        (options) =>
          options.unique && options.partialFilterExpression.current === "yes",
      ),
      owner,
    );
  }
  assert.equal(
    models.HousingApplicationModel.schema.path("specialNeeds").options.select,
    false,
  );
});

test("batch 9-13 enums reject unsupported values", () => {
  const cases = [
    [models.GradeChangeRequestModel, { requestType: "swap" }],
    [models.StudentInvoiceModel, { status: "overdue" }],
    [models.PaymentModel, { method: "crypto" }],
    [models.HousingRoomModel, { genderPolicy: "mixed" }],
    [models.StudentServiceRequestModel, { serviceType: "transcript" }],
  ];
  for (const [Model, values] of cases) {
    const error = new Model({ tenantId: newId(), ...values }).validateSync();
    assert.ok(error, `${Model.modelName} ${JSON.stringify(values)}`);
  }
});

test("fees can be billed before a Student exists and late fees separately", async () => {
  const invoice = new models.StudentInvoiceModel({
    tenantId: newId(),
    personId: newId(),
    feeScheduleVersionId: newId(),
    source: { subjectType: "AdmissionApplicationModel", subjectId: newId() },
  });
  await invoice.validate();
  assert.equal(invoice.studentId, undefined);
  const sources = models.StudentInvoiceModel.schema
    .path("source")
    .schema.path("subjectType").enumValues;
  assert.ok(sources.includes("StudentInvoiceModel"));
});

test("policy holds the appeal window and distinctions used by batches 9 and 10", () => {
  const policy = new models.AcademicPolicyVersionModel({
    gradeChangeRules: { appealWindowDays: 14 },
    graduationRules: { distinctions: [{ title: name, minimumCgpa: 3.25 }] },
  });
  assert.equal(policy.gradeChangeRules.appealWindowDays, 14);
  assert.equal(policy.graduationRules.distinctions[0].minimumCgpa, 3.25);
});

test("hold waivers cover the same services as holds", () => {
  const { schema } = models.StudentHoldModel;
  const blocked = schema.path("blockedServices").caster.enumValues;
  const waived = schema.path("waivers").schema.path("services")
    .caster.enumValues;
  assert.ok(blocked.includes("add_drop"));
  assert.deepEqual(waived, blocked);
});

test("requests record when they were withdrawn or cancelled", () => {
  for (const name of [
    "GradeReportSubmissionModel",
    "GradeChangeRequestModel",
    "AcademicCreditRecognitionModel",
    "GraduationApplicationModel",
    "HousingApplicationModel",
  ]) {
    assert.ok(models[name].schema.path("withdrawnAt"), name);
  }
  for (const path of ["cancelledAt", "cancelledBy", "cancellationReason.en"]) {
    assert.ok(models.DocumentIssuanceRequestModel.schema.path(path), path);
  }
  assert.ok(models.HousingAllocationModel.schema.path("endedAt"));
});

test("a failed conferral can be retried and a rejection explained", () => {
  const application = new models.GraduationApplicationModel({
    tenantId: newId(),
    decision: { note: name },
    conferral: { lastError: "timeout" },
  });
  assert.equal(application.validateSync(), undefined);
  assert.equal(application.conferral.attempts, 0);
  assert.equal(application.decision.note.en, name.en);
});

test("an applicant's receipt has an owner and a student copy is marked", () => {
  const receipt = new models.IssuedDocumentModel({
    tenantId: newId(),
    documentType: "payment_receipt",
    personId: newId(),
  });
  assert.equal(receipt.validateSync(), undefined);
  assert.equal(receipt.copyType, "official");
  assert.deepEqual(
    models.IssuedDocumentModel.schema.path("copyType").enumValues,
    models.DocumentIssuanceRequestModel.schema.path("copyType").enumValues,
  );
});

test("refund account details are hidden from normal queries", () => {
  assert.equal(
    models.PaymentModel.schema.path("refundAccount").options.select,
    false,
  );
});
