const { test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const models = require("../models");

const newId = () => new mongoose.Types.ObjectId();
const name = { en: "Example", am: "ምሳሌ" };
const newModels = [
  models.GradingScaleVersionModel,
  models.AcademicPolicyVersionModel,
];

test("batch 2 models are registered with tenant, provenance and project conventions", () => {
  assert.equal(Object.keys(models).length, 101);
  for (const model of newModels) {
    assert.equal(model.schema.options.timestamps, true);
    assert.equal(model.schema.options.optimisticConcurrency, true);
    assert.equal(
      model.schema.path("tenantId").options.ref,
      "OrganizationModel",
    );
    assert.equal(model.schema.path("createdBy").options.ref, "UserModel");
    assert.equal(
      model.schema.path("importBatchId").options.ref,
      "ImportBatchModel",
    );
    assert.equal(model.schema.path("updatedBy"), undefined);
    assert.equal(model.schema.path("name.en").options.required, true);
    assert.equal(model.schema.path("name.am").options.required, true);
    assert.equal(model.schema.path("description.en").options.required, false);
    const inspect = (schema) =>
      schema.eachPath((_name, path) => {
        if (path.schema) inspect(path.schema);
        const ref = path.options.ref || path.caster?.options?.ref;
        if (ref) assert.ok(models[ref], ref);
      });
    inspect(model.schema);
  }
});

test("version families normalize codes and begin as draft revisions", () => {
  for (const model of newModels) {
    const document = new model({ code: " UG_REGULAR ", name });
    assert.equal(document.code, "ug_regular");
    assert.equal(document.version, 1);
    assert.equal(document.status, "draft");
    assert.deepEqual(model.schema.path("status").enumValues, [
      "draft",
      "active",
      "retired",
    ]);
    assert.equal(
      model.schema.path("previousVersionId").options.ref,
      model.modelName,
    );
  }
});

test("grades have configurable labels, numeric boundaries and explicit pass/GPA flags", () => {
  const scale = new models.GradingScaleVersionModel({
    name,
    bands: [
      {
        label: " Custom A ",
        minimumScore: 85,
        maximumScore: 100,
        gradePoint: 4,
        isPassing: "yes",
        countsTowardGpa: "yes",
      },
    ],
    specialGrades: [
      { label: "I", gradePoint: null, isPassing: "no", countsTowardGpa: "no" },
    ],
  });
  assert.equal(scale.maximumScore, 100);
  assert.equal(scale.maximumGradePoint, 4);
  assert.equal(scale.scoreRounding.mode, "none");
  assert.equal(scale.bands[0].label, "Custom A");
  assert.equal(scale.specialGrades[0].gradePoint, null);
  for (const array of ["bands", "specialGrades"]) {
    const schema = models.GradingScaleVersionModel.schema.path(array).schema;
    assert.ok(scale[array][0]._id);
    assert.deepEqual(schema.path("label").enumValues, []);
    for (const field of ["isPassing", "countsTowardGpa"]) {
      assert.deepEqual(schema.path(field).enumValues, ["yes", "no"]);
      assert.equal(schema.path(field).defaultValue, undefined);
    }
  }
  assert.equal(
    models.GradingScaleVersionModel.schema
      .path("specialGrades")
      .schema.path("minimumScore"),
    undefined,
  );
});

test("policy scopes and repeat selection are structured rather than arbitrary data", () => {
  const policy = new models.AcademicPolicyVersionModel({ name });
  for (const field of [
    "programIds",
    "academicLevelIds",
    "studyModeIds",
    "campusIds",
    "standingRules",
    "progressionRules",
  ]) {
    assert.deepEqual(policy[field], []);
  }
  assert.equal(policy.gpaRules.repeatHandling, "latest");
  assert.equal(policy.gpaRules.decimalPlaces, 2);
  assert.equal(policy.gpaRules.roundingMode, "half_up");
  assert.deepEqual(
    models.AcademicPolicyVersionModel.schema
      .path("gpaRules")
      .schema.path("repeatHandling").enumValues,
    ["latest", "highest", "all"],
  );
  for (const field of [
    "advisorReviewForCustomSelection",
    "advisorReviewForAddDrop",
    "allowPriorPassForCorequisites",
  ]) {
    assert.deepEqual(
      models.AcademicPolicyVersionModel.schema
        .path("registrationRules")
        .schema.path(field).enumValues,
      ["yes", "no"],
    );
    assert.equal(policy.registrationRules[field], undefined);
  }
});

test("workflow references reuse the existing definition model", () => {
  const rules =
    models.AcademicPolicyVersionModel.schema.path("creditLoadRules").schema;
  for (const field of [
    "underloadWorkflowDefinitionId",
    "overloadWorkflowDefinitionId",
  ]) {
    assert.equal(rules.path(field).options.ref, "WorkflowDefinitionModel");
  }
  assert.equal(
    models.AcademicPolicyVersionModel.schema.path("gradingScaleVersionId")
      .options.ref,
    "GradingScaleVersionModel",
  );
});

test("editable rule arrays have Mongo IDs but singleton rule blocks do not", () => {
  const policy = new models.AcademicPolicyVersionModel({
    name,
    standingRules: [{ priority: 1, outcome: "probation", maximumCgpa: 2 }],
    progressionRules: [{ targetStudyYear: 2, minimumEarnedCredits: 30 }],
  });
  assert.ok(policy.standingRules[0]._id);
  assert.ok(policy.progressionRules[0]._id);
  for (const field of [
    "creditLoadRules",
    "registrationRules",
    "gpaRules",
    "graduationRules",
  ]) {
    assert.equal(policy[field]._id, undefined);
  }
});

test("enrollment and placement pin policy without duplicating a grading-scale reference", () => {
  const policyId = newId();
  for (const model of [
    models.StudentProgramEnrollmentModel,
    models.StudentProgramPlacementModel,
  ]) {
    assert.equal(
      model.schema.path("academicPolicyVersionId").options.ref,
      "AcademicPolicyVersionModel",
    );
    assert.equal(model.schema.path("gradingScaleVersionId"), undefined);
    assert.equal(
      String(
        new model({ academicPolicyVersionId: policyId })
          .academicPolicyVersionId,
      ),
      String(policyId),
    );
    assert.ok(
      model.schema
        .indexes()
        .some(
          ([keys, options]) =>
            keys.tenantId === 1 &&
            keys.academicPolicyVersionId === 1 &&
            keys.status === 1 &&
            !options.unique,
        ),
    );
  }
  const activeIndex = models.StudentProgramPlacementModel.schema
    .indexes()
    .find(([keys, options]) => keys.enrollmentId === 1 && options.unique);
  assert.deepEqual(activeIndex[1].partialFilterExpression, {
    status: "active",
  });
});

test("version/source uniqueness remains tenant scoped and array indexes are separate", () => {
  const scopes = [
    "programIds",
    "academicLevelIds",
    "studyModeIds",
    "campusIds",
  ];
  for (const model of newModels) {
    assert.ok(
      model.schema
        .indexes()
        .some(
          ([keys, options]) =>
            keys.tenantId === 1 &&
            keys.code === 1 &&
            keys.version === 1 &&
            options.unique,
        ),
    );
    const source = model.schema
      .indexes()
      .find(([keys]) => keys.sourceSystem === 1);
    assert.equal(source[1].unique, true);
    assert.deepEqual(source[1].partialFilterExpression, {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    });
    for (const [keys] of model.schema.indexes()) {
      assert.equal(keys.tenantId, 1);
      assert.ok(
        scopes.filter((field) => keys[field] !== undefined).length <= 1,
      );
    }
  }
});

test("finite bounds, required business configuration and band coverage belong to controllers", () => {
  for (const [schema, field] of [
    [models.GradingScaleVersionModel.schema, "version"],
    [
      models.GradingScaleVersionModel.schema.path("bands").schema,
      "minimumScore",
    ],
    [
      models.AcademicPolicyVersionModel.schema.path("creditLoadRules").schema,
      "maximumCredits",
    ],
    [
      models.AcademicPolicyVersionModel.schema.path("standingRules").schema,
      "priority",
    ],
  ]) {
    for (const option of ["required", "min", "max", "validate"]) {
      assert.equal(schema.path(field).options[option], undefined);
    }
  }
});

test("operational enums reject unsupported values while grade labels remain extensible", () => {
  const scale = new models.GradingScaleVersionModel({
    name,
    status: "published",
    scoreRounding: { mode: "arbitrary" },
  });
  const policy = new models.AcademicPolicyVersionModel({
    name,
    gpaRules: { repeatHandling: "first" },
    standingRules: [{ outcome: "automatic_withdrawal" }],
  });
  assert.ok(scale.validateSync().errors.status);
  assert.ok(scale.validateSync().errors["scoreRounding.mode"]);
  assert.ok(policy.validateSync().errors["gpaRules.repeatHandling"]);
  assert.ok(policy.validateSync().errors["standingRules.0.outcome"]);
});
