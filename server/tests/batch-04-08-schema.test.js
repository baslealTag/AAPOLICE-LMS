const { test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const models = require("../models");
const { QUESTION_TYPES } = require("../utils/questionTypes");

const name = { en: "Example", am: "ምሳሌ" };
const newId = () => new mongoose.Types.ObjectId();

const batchModels = [
  "AdmissionApplicationModel",
  "InitialStudentRegistrationModel",
  "RegistrationExceptionRequestModel",
  "StudentClassGroupModel",
  "CourseOfferingModel",
  "TeachingAssignmentModel",
  "StudentAdvisingAssignmentModel",
  "StudentTermRegistrationModel",
  "CourseSelectionRequestModel",
  "StudentCourseRegistrationModel",
  "LearningSpaceModel",
  "TimetableEntryModel",
  "ClassSessionModel",
  "AttendanceRecordModel",
  "ELearningCourseModel",
  "CourseTeachingPlanModel",
  "CourseLearningMaterialModel",
  "QuestionBankModel",
  "QuestionModel",
  "AssessmentSchemeVersionModel",
  "AssessmentModel",
  "AssessmentVersionModel",
  "StudentAssessmentAssignmentModel",
  "AssessmentAttemptModel",
  "StudentAssessmentResponseModel",
  "AssessmentGradingRecordModel",
  "AssessmentResultModel",
  "CourseResultModel",
];

const hasIndex = (model, expectedKeys, check = () => true) =>
  model.schema
    .indexes()
    .some(
      ([keys, options]) =>
        JSON.stringify(keys) === JSON.stringify(expectedKeys) &&
        check(options),
    );

test("batches 4-8 register 28 models with project conventions", () => {
  assert.equal(Object.keys(models).length, 114);
  for (const modelName of batchModels) {
    const model = models[modelName];
    assert.ok(model, modelName);
    assert.equal(model.schema.options.timestamps, true, modelName);
    assert.equal(model.schema.options.optimisticConcurrency, true, modelName);
    assert.equal(model.schema.path("updatedBy"), undefined, modelName);
    assert.equal(model.schema.path("tenantId").options.required, true);
    const inspect = (schema) =>
      schema.eachPath((key, field) => {
        if (field.schema) inspect(field.schema);
        const ref = field.options.ref || field.caster?.options?.ref;
        if (ref) assert.ok(models[ref], `${modelName}.${key} -> ${ref}`);
        if (key === "status" || key.endsWith(".status")) {
          assert.ok(field.enumValues.length > 0, `${modelName}.${key}`);
        }
      });
    inspect(model.schema);
  }
});

test("admission keeps ranked choices, decision and retry state apart", async () => {
  const application = new models.AdmissionApplicationModel({
    tenantId: newId(),
    choices: [{ preference: 1, programId: newId() }],
    qualifications: [{ type: "national_exam", score: 512, maximumScore: 600 }],
  });
  await application.validate();
  assert.ok(application.choices[0]._id);
  assert.equal(application.qualifications[0].type, "national_exam");
  assert.equal(application.status, "draft");
  assert.equal(application.current, "yes");
  assert.equal(application.decision.outcome, "none");
  assert.equal(application.decision.applicantResponse, "pending");
  assert.equal(application.reviewAssignment.state, "awaiting_assignment");
  assert.ok(
    hasIndex(
      models.AdmissionApplicationModel,
      { tenantId: 1, campaignId: 1, personId: 1 },
      (options) =>
        options.unique && options.partialFilterExpression.current === "yes",
    ),
  );
});

test("initial registration finalization is idempotent and links one enrollment", () => {
  const model = models.InitialStudentRegistrationModel;
  assert.ok(
    hasIndex(
      model,
      { tenantId: 1, "finalization.idempotencyKey": 1 },
      (options) => options.unique,
    ),
  );
  assert.ok(
    hasIndex(
      model,
      { tenantId: 1, "result.enrollmentId": 1 },
      (options) => options.unique,
    ),
  );
  assert.equal(
    model.schema.path("result.enrollmentId").options.ref,
    "StudentProgramEnrollmentModel",
  );
});

test("registration exceptions have no expired status and default to draft", () => {
  const model = models.RegistrationExceptionRequestModel;
  assert.deepEqual(model.schema.path("status").enumValues, [
    "draft",
    "pending",
    "approved",
    "rejected",
    "cancelled",
  ]);
  assert.equal(model.schema.path("reason.en").options.required, true);
  assert.equal(model.schema.path("onBehalfOf").defaultValue, "no");
});

test("course delivery enforces one active primary instructor and capacity counter", () => {
  assert.equal(models.CourseOfferingModel.schema.path("enrolledCount").defaultValue, 0);
  assert.ok(
    hasIndex(
      models.TeachingAssignmentModel,
      { tenantId: 1, courseOfferingId: 1, role: 1 },
      (options) =>
        options.unique &&
        options.partialFilterExpression.role === "primary_instructor",
    ),
  );
  assert.deepEqual(
    models.StudentAdvisingAssignmentModel.schema.path("scopeType").enumValues,
    ["enrollment", "class_group", "cohort"],
  );
});

test("term registration and course registrations stay unique while current", async () => {
  assert.ok(
    hasIndex(
      models.StudentTermRegistrationModel,
      { tenantId: 1, enrollmentId: 1, academicTermId: 1 },
      (options) => options.unique,
    ),
  );
  assert.ok(
    hasIndex(
      models.StudentCourseRegistrationModel,
      { tenantId: 1, studentId: 1, courseOfferingId: 1 },
      (options) => options.unique,
    ),
  );
  const shared = new models.StudentCourseRegistrationModel({
    tenantId: newId(),
    studentId: newId(),
    courseOfferingId: newId(),
    creditApplications: [
      { enrollmentId: newId(), credits: 4 },
      { enrollmentId: newId(), credits: 6 },
    ],
  });
  await shared.validate();
  assert.equal(shared.creditApplications.length, 2);
  assert.equal(shared.creditApplications[1].status, "applied");
});

test("registration slips extend IssuedDocument with a typed snapshot", async () => {
  const slip = new models.IssuedDocumentModel({
    tenantId: newId(),
    documentType: "registration_slip",
    termRegistrationId: newId(),
    registrationSlip: {
      totalCredits: 22,
      courses: [{ courseCode: "EENG4101", courseName: name, credits: 3 }],
    },
  });
  await slip.validate();
  assert.equal(slip.registrationSlip.courses[0].credits, 3);
  assert.equal(new models.IssuedDocumentModel({}).registrationSlip, undefined);
});

test("attendance keeps one record per student and session", () => {
  assert.ok(
    hasIndex(
      models.AttendanceRecordModel,
      { tenantId: 1, classSessionId: 1, studentCourseRegistrationId: 1 },
      (options) => options.unique,
    ),
  );
  assert.ok(
    hasIndex(
      models.ClassSessionModel,
      { tenantId: 1, timetableEntryId: 1, startsAt: 1 },
      (options) => options.unique,
    ),
  );
});

test("question keys, rubrics and explanations are hidden by default", async () => {
  const schema = models.QuestionModel.schema;
  assert.equal(schema.path("answerKey").options.select, false);
  assert.equal(schema.path("rubric").options.select, false);
  assert.equal(schema.path("explanation").options.select, false);
  assert.equal(
    models.AssessmentVersionModel.schema.path("accessCodeHash").options.select,
    false,
  );
  const question = new models.QuestionModel({
    tenantId: newId(),
    type: "single_choice",
    questionLang: "en",
    stem: "What is 2 + 2?",
    options: [{ label: "3" }, { label: "4" }],
  });
  await question.validate();
  assert.ok(question.options[0]._id);
});

test("a question accepts only the listed types", async () => {
  const question = (type) =>
    new models.QuestionModel({
      tenantId: newId(),
      type,
      questionLang: "en",
      stem: "Example",
    });
  for (const type of Object.keys(QUESTION_TYPES)) {
    await question(type).validate();
  }
  await assert.rejects(question("custom").validate(), /type/);
  await assert.rejects(question(undefined).validate(), /type/);
});

test("question limits are whole numbers and may be empty", async () => {
  const question = (configuration, blank = {}) =>
    new models.QuestionModel({
      tenantId: newId(),
      type: "fill_blank",
      questionLang: "en",
      stem: "Example",
      configuration,
      answerKey: { blankAnswers: [{ blankId: newId(), ...blank }] },
    });
  const maximums = ["maxSelections", "maxWords", "maxFiles", "maxFileSizeBytes"];
  for (const field of ["minSelections", ...maximums]) {
    for (const value of [1, "3", null, "", undefined]) {
      await question({ [field]: value }).validate();
    }
    for (const value of [-1, 2.5]) {
      await assert.rejects(
        question({ [field]: value }).validate(),
        new RegExp(field),
      );
    }
  }
  await question({ minSelections: 0 }).validate();
  for (const field of maximums) {
    await assert.rejects(question({ [field]: 0 }).validate(), /minimum/);
  }
  await question({}, { numericTolerance: 0.1 }).validate();
  await assert.rejects(
    question({}, { numericTolerance: -0.1 }).validate(),
    /numericTolerance/,
  );
});

test("a question is written in one listed language", async () => {
  const question = (questionLang, stem = "ምሳሌ") =>
    new models.QuestionModel({
      tenantId: newId(),
      type: "essay",
      questionLang,
      stem,
    });
  for (const lang of ["en", "am", "or", "ti", "so", "af"]) {
    await question(lang).validate();
  }
  await assert.rejects(question("fr").validate(), /questionLang/);
  await assert.rejects(question(undefined).validate(), /questionLang/);
  await assert.rejects(question("en", name).validate(), /stem/);
});

test("assessment versions separate availability, due date, time limit and release", async () => {
  const version = new models.AssessmentVersionModel({
    tenantId: newId(),
    sections: [
      {
        items: [
          { kind: "task", taskPrompt: name, marks: 7, gradingMode: "manual" },
        ],
      },
    ],
  });
  await version.validate();
  assert.ok(version.sections[0].items[0]._id);
  assert.equal(version.attempts.maximumAttempts, 1);
  assert.equal(version.visibility.marks, "after_grading");
  assert.equal(version.visibility.correctAnswers, "never");
  for (const path of [
    "timing.availableFrom",
    "timing.dueAt",
    "timing.timeLimitMinutes",
  ]) {
    assert.ok(models.AssessmentVersionModel.schema.path(path), path);
  }
});

test("attempts, grading and results preserve history", () => {
  assert.ok(
    hasIndex(
      models.AssessmentAttemptModel,
      { tenantId: 1, assignmentId: 1 },
      (options) =>
        options.unique &&
        options.partialFilterExpression.status === "in_progress",
    ),
  );
  assert.ok(
    hasIndex(
      models.AssessmentGradingRecordModel,
      { tenantId: 1, responseId: 1 },
      (options) =>
        options.unique && options.partialFilterExpression.current === "yes",
    ),
  );
  assert.ok(
    hasIndex(
      models.CourseResultModel,
      { tenantId: 1, studentCourseRegistrationId: 1 },
      (options) =>
        options.unique && options.partialFilterExpression.current === "yes",
    ),
  );
  assert.deepEqual(
    models.AssessmentResultModel.schema.path("status").enumValues,
    ["provisional", "final", "voided"],
  );
});

// The paths a record is refused for, sorted.
const refused = (Model, values) =>
  Object.keys(
    new Model({ tenantId: newId(), ...values }).validateSync()?.errors || {},
  ).sort();

test("a course offering needs its term and the unit that teaches it", () => {
  assert.deepEqual(refused(models.CourseOfferingModel, {}), [
    "academicTermId",
    "offeringUnitId",
  ]);
});

test("only a question item needs a question", () => {
  const paths = (item) =>
    refused(models.AssessmentVersionModel, { sections: [{ items: [item] }] });
  assert.deepEqual(paths({ kind: "question" }), [
    "sections.0.items.0.questionId",
  ]);
  assert.deepEqual(paths({ kind: "question", questionId: newId() }), []);
  assert.deepEqual(paths({ kind: "pool", pool: { drawCount: 2 } }), []);
  assert.deepEqual(paths({ kind: "task", taskPrompt: name }), []);
});

test("answers, marks and results always say what they belong to", () => {
  assert.deepEqual(refused(models.StudentAssessmentResponseModel, {}), [
    "answerMethod",
    "attemptId",
    "slotId",
  ]);
  assert.deepEqual(refused(models.AssessmentGradingRecordModel, {}), [
    "attemptId",
    "method",
    "responseId",
    "slotId",
  ]);
  assert.deepEqual(refused(models.AssessmentResultModel, {}), [
    "attemptId",
    "contribution",
    "maximumMarks",
  ]);
});

test("a result rounds its percentage and keeps the penalty in its history", async () => {
  const result = new models.AssessmentResultModel({
    tenantId: newId(),
    attemptId: newId(),
    contribution: "marked",
    maximumMarks: 3,
    percentage: (2 / 3) * 100,
    history: [
      { rawMarks: 2, latePenaltyMarks: 1, awardedMarks: 1, reason: "Waived" },
    ],
  });
  await result.validate();
  assert.equal(result.percentage, 66.67);
  assert.equal(result.history[0].latePenaltyMarks, 1);
  result.percentage = undefined;
  await result.validate();
});

test("a course result needs its outcome and rules once it is graded", () => {
  const Model = models.CourseResultModel;
  const context = {
    studentCourseRegistrationId: newId(),
    studentId: newId(),
    courseOfferingId: newId(),
    courseVersionId: newId(),
    academicTermId: newId(),
  };
  const graded = {
    ...context,
    status: "calculated",
    academicPolicyVersionId: newId(),
    gradingScaleVersionId: newId(),
    isPassing: "no",
    countsTowardGpa: "no",
  };
  assert.deepEqual(refused(Model, {}), Object.keys(context).sort());
  assert.deepEqual(refused(Model, context), []);
  for (const status of ["calculated", "submitted", "approved", "superseded"]) {
    assert.deepEqual(refused(Model, { ...context, status }), [
      "academicPolicyVersionId",
      "assessmentSchemeVersionId",
      "countsTowardGpa",
      "gradingScaleVersionId",
      "isPassing",
    ]);
  }
  // Calculated here: the scheme too. A special or imported grade has none.
  assert.deepEqual(refused(Model, graded), ["assessmentSchemeVersionId"]);
  assert.deepEqual(refused(Model, { ...graded, specialGradeId: newId() }), []);
  assert.deepEqual(refused(Model, { ...graded, importBatchId: newId() }), []);
  assert.deepEqual(refused(Model, { ...graded, sourceSystem: "sis" }), []);

  // A saved draft is checked again when its status changes.
  const saved = Model.hydrate({ _id: newId(), tenantId: newId(), ...context });
  saved.status = "draft";
  assert.equal(saved.validateSync(), undefined);
  saved.status = "calculated";
  assert.ok(saved.validateSync().errors.isPassing);
});

test("a corrected course result says why it changed", () => {
  const errors = (values) => refused(models.CourseResultModel, values);
  assert.ok(!errors({}).includes("changeReason"));
  assert.ok(errors({ version: 2 }).includes("changeReason"));
  assert.ok(
    !errors({ version: 2, changeReason: "Total added wrongly" }).includes(
      "changeReason",
    ),
  );
});

test("batch 4-8 enums reject unsupported values", () => {
  const cases = [
    [models.AdmissionApplicationModel, { status: "approved" }],
    [models.CourseSelectionRequestModel, { requestType: "swap" }],
    [models.AttendanceRecordModel, { status: "sick" }],
    [models.AssessmentModel, { purpose: "homework" }],
    [models.AssessmentModel, { contribution: "bonus" }],
  ];
  for (const [Model, values] of cases) {
    const error = new Model({ tenantId: newId(), ...values }).validateSync();
    assert.ok(error, `${Model.modelName} ${JSON.stringify(values)}`);
  }
});
