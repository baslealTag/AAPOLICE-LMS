const { test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const models = require("../models");

const name = { en: "Example", am: "ምሳሌ" };
const newId = () => new mongoose.Types.ObjectId();
const windowSchema =
  models.RegistrationCampaignModel.schema.path("windows").schema;
const assignmentSchema = windowSchema.path("reviewAssignment").schema;
const groupSchema = assignmentSchema.path("groups").schema;
const rosterSchema = groupSchema.path("stepAssignments").schema;
const questionSchema = models.FormDefinitionModel.schema.path("fields").schema;
const answerSchema = models.FormSubmissionModel.schema.path("answers").schema;

test("batch 3 registers one new model and preserves schema conventions and references", () => {
  assert.equal(Object.keys(models).length, 102);
  assert.equal(models.ReviewerGroupModel, undefined);
  for (const model of [
    models.FormDefinitionModel,
    models.FormSubmissionModel,
    models.RegistrationCampaignModel,
    models.WorkflowInstanceModel,
    models.WorkflowTaskModel,
  ]) {
    assert.equal(model.schema.options.timestamps, true);
    assert.equal(model.schema.options.optimisticConcurrency, true);
    assert.equal(
      model.schema.path("tenantId").options.ref,
      "OrganizationModel",
    );
    assert.equal(model.schema.path("updatedBy"), undefined);
    const inspect = (schema) =>
      schema.eachPath((_key, field) => {
        if (field.schema) inspect(field.schema);
        const ref = field.options.ref || field.caster?.options?.ref;
        if (ref) assert.ok(models[ref], ref);
      });
    inspect(model.schema);
  }
});

test("form labels/names and choice labels use required multilingual helpers", () => {
  for (const schema of [
    models.FormDefinitionModel.schema,
    models.RegistrationCampaignModel.schema,
    windowSchema,
    groupSchema,
  ]) {
    assert.equal(schema.path("name.en").options.required, true);
    assert.equal(schema.path("name.am").options.required, true);
    assert.equal(schema.path("description.en").options.required, false);
  }
  for (const schema of [
    questionSchema,
    questionSchema.path("options").schema,
  ]) {
    assert.equal(schema.path("label.en").options.required, true);
    assert.equal(schema.path("label.am").options.required, true);
  }
  assert.equal(questionSchema.path("helpText.am").options.required, false);
});

test("all eight supported form types and required Boolean convention are preserved", () => {
  assert.deepEqual(questionSchema.path("type").enumValues, [
    "text",
    "description",
    "number",
    "date",
    "boolean",
    "select",
    "multiselect",
    "file",
  ]);
  assert.equal(questionSchema.path("required").instance, "Boolean");
  assert.equal(questionSchema.path("required").defaultValue, false);
  const form = new models.FormDefinitionModel({
    code: " EXTRA ",
    name,
    fields: [{ key: " NEEDS_HOUSING ", label: name }],
  });
  assert.equal(form.code, "extra");
  assert.equal(form.fields[0].key, "needs_housing");
  assert.equal(form.fields[0].type, "text");
  assert.equal(form.fields[0]._id, undefined);
});

test("choices separate stable values from labels and retain configurable constraints", () => {
  const form = new models.FormDefinitionModel({
    name,
    fields: [
      {
        key: "contact",
        label: name,
        type: "select",
        options: [{ value: " phone ", label: name }],
        constraints: {
          maximumLength: 50,
          maximumFiles: 3,
          allowedMimeTypes: ["application/pdf"],
        },
      },
    ],
  });
  assert.equal(form.fields[0].options[0].value, "phone");
  assert.equal(form.fields[0].options[0].label.en, name.en);
  assert.equal(form.fields[0].options[0]._id, undefined);
  assert.equal(form.fields[0].constraints._id, undefined);
  assert.equal(form.fields[0].constraints.maximumFiles, 3);
  assert.equal(
    new models.FormDefinitionModel({
      name,
      fields: [{ key: "notes", label: name }],
    }).fields[0].constraints,
    undefined,
  );
});

test("typed answers preserve false, zero, multiple values and direct media paths", () => {
  const submission = new models.FormSubmissionModel({
    answers: [
      { fieldKey: " BOOLEAN ", booleanValue: false },
      { fieldKey: "number", numberValue: 0 },
      { fieldKey: "text", textValue: "Details" },
      { fieldKey: "date", dateValue: "2027-05-01" },
      { fieldKey: "single", optionValue: "phone" },
      { fieldKey: "multiple", optionValues: ["a", "b"] },
      { fieldKey: "file", filePaths: [" private/document.pdf "] },
    ],
    reason: " Explanation ",
    attachmentEvidence: ["private/evidence.pdf"],
    previousSubmissionId: newId(),
  });
  assert.equal(submission.answers[0].fieldKey, "boolean");
  assert.equal(submission.answers[0].booleanValue, false);
  assert.equal(submission.answers[1].numberValue, 0);
  assert.ok(submission.answers[3].dateValue instanceof Date);
  assert.deepEqual(submission.answers[5].optionValues, ["a", "b"]);
  assert.deepEqual(submission.answers[6].filePaths, ["private/document.pdf"]);
  assert.equal(submission.answers[6]._id, undefined);
  assert.equal(submission.reason, "Explanation");
  assert.equal(answerSchema.path("filePaths").caster.instance, "String");
  assert.equal(answerSchema.path("filePaths").caster.options.ref, undefined);
  assert.equal(models.FormSubmissionModel.schema.path("data"), undefined);
  assert.equal(
    models.FormSubmissionModel.schema.path("previousSubmissionId").options.ref,
    "FormSubmissionModel",
  );
});

test("campaign scope arrays and routing modes have explicit defaults and enums", () => {
  const campaign = new models.RegistrationCampaignModel({
    code: " ENGINEERING_2027 ",
    name,
    windows: [{ name, purpose: "application" }],
  });
  assert.equal(campaign.code, "engineering_2027");
  assert.equal(campaign.version, 1);
  assert.equal(campaign.status, "draft");
  for (const field of [
    "cohortIds",
    "programIds",
    "academicLevelIds",
    "studyModeIds",
    "campusIds",
  ])
    assert.deepEqual(campaign[field], []);
  assert.deepEqual(
    models.RegistrationCampaignModel.schema.path("purpose").enumValues,
    ["initial", "periodic"],
  );
  assert.deepEqual(windowSchema.path("purpose").enumValues, [
    "application",
    "initial_registration",
    "term_registration",
    "course_selection",
    "add_drop",
  ]);
  assert.deepEqual(assignmentSchema.path("mode").enumValues, [
    "balanced_groups",
    "direct",
    "assigned_advisor",
  ]);
  assert.equal(campaign.windows[0].reviewAssignment.mode, "direct");
  assert.equal(campaign.windows[0].reviewAssignment.nextSequenceNumber, 0);
  assert.equal(campaign.windows[0].reviewAssignment._id, undefined);
});

test("review groups select organizational units while workflow definitions keep approval order", () => {
  const campaign = new models.RegistrationCampaignModel({
    name,
    windows: [
      {
        name,
        reviewAssignment: {
          mode: "balanced_groups",
          groups: [
            {
              name,
              workflowDefinitionId: newId(),
              stepAssignments: [{ step: 1, approverOrgUnitIds: [newId()] }],
            },
          ],
        },
      },
    ],
  });
  const window = campaign.windows[0];
  const group = window.reviewAssignment.groups[0];
  assert.ok(window._id);
  assert.ok(group._id);
  assert.equal(group.acceptNewAssignments, "yes");
  assert.equal(group.stepAssignments[0]._id, undefined);
  assert.equal(
    rosterSchema.path("approverOrgUnitIds").caster.options.ref,
    "OrganizationUnitModel",
  );
  assert.equal(rosterSchema.path("approverPositionIds"), undefined);
  assert.equal(rosterSchema.path("orgunitId"), undefined);
  assert.equal(
    models.WorkflowDefinitionModel.schema.path("steps.approverOrgUnitIds"),
    undefined,
  );
  assert.equal(models.GroupModel.schema.path("stepAssignments"), undefined);
});

test("publication definitions and student-review definitions remain separate references", () => {
  assert.equal(
    models.RegistrationCampaignModel.schema.path("approvalWorkflowDefinitionId")
      .options.ref,
    "WorkflowDefinitionModel",
  );
  assert.equal(
    models.RegistrationCampaignModel.schema.path("approvalWorkflowInstanceId")
      .options.ref,
    "WorkflowInstanceModel",
  );
  assert.equal(
    groupSchema.path("workflowDefinitionId").options.ref,
    "WorkflowDefinitionModel",
  );
  assert.equal(
    assignmentSchema.path("workflowDefinitionId").options.ref,
    "WorkflowDefinitionModel",
  );
  assert.equal(windowSchema.path("workflowDefinitionId"), undefined);
});

test("optional routing context does not alter generic workflows or their statuses", () => {
  const instance = new models.WorkflowInstanceModel({});
  assert.equal(instance.reviewContext, undefined);
  const context =
    models.WorkflowInstanceModel.schema.path("reviewContext").schema;
  assert.equal(
    context.path("campaignId").options.ref,
    "RegistrationCampaignModel",
  );
  assert.equal(context.path("campaignWindowId").options.ref, undefined);
  assert.equal(context.path("reviewGroupId").options.ref, undefined);
  assert.equal(
    models.WorkflowTaskModel.schema.path("reviewGroupId").options.ref,
    undefined,
  );
  assert.equal(
    models.WorkflowTaskModel.schema.path("assignedPositionId").options.ref,
    "UserPositionModel",
  );
  assert.deepEqual(
    models.WorkflowInstanceModel.schema.path("status").enumValues,
    ["pending", "in_progress", "approved", "rejected"],
  );
  assert.deepEqual(models.WorkflowTaskModel.schema.path("status").enumValues, [
    "pending",
    "approved",
    "rejected",
  ]);
});

test("indexes preserve unique workflow tasks/idempotency and isolate campaign array scopes", () => {
  const scopes = [
    "programIds",
    "cohortIds",
    "academicLevelIds",
    "studyModeIds",
    "campusIds",
  ];
  for (const [keys] of models.RegistrationCampaignModel.schema.indexes()) {
    assert.equal(keys.tenantId, 1);
    assert.ok(scopes.filter((key) => keys[key]).length <= 1);
  }
  assert.ok(
    models.RegistrationCampaignModel.schema
      .indexes()
      .some(
        ([keys, options]) =>
          keys.code === 1 && keys.version === 1 && options.unique,
      ),
  );
  const approval = models.RegistrationCampaignModel.schema
    .indexes()
    .find(([keys]) => keys.approvalWorkflowInstanceId === 1);
  assert.deepEqual(approval[1].partialFilterExpression, {
    approvalWorkflowInstanceId: { $type: "objectId" },
  });
  const source = models.RegistrationCampaignModel.schema
    .indexes()
    .find(([keys]) => keys.sourceSystem === 1);
  assert.deepEqual(source[1].partialFilterExpression, {
    sourceSystem: { $type: "string" },
    externalId: { $type: "string" },
  });
  assert.ok(
    models.WorkflowTaskModel.schema
      .indexes()
      .some(
        ([keys, options]) =>
          keys.instanceId === 1 && keys.step === 1 && options.unique,
      ),
  );
  assert.ok(
    models.WorkflowTaskModel.schema
      .indexes()
      .some(
        ([keys]) =>
          keys.reviewGroupId === 1 &&
          keys.assignedMembershipId === 1 &&
          keys.status === 1,
      ),
  );
  assert.ok(
    models.WorkflowInstanceModel.schema
      .indexes()
      .some(([keys, options]) => keys.idempotencyKey === 1 && options.unique),
  );
});

test("answer matching, unit permissions, numeric bounds and distribution remain controller work", () => {
  for (const [schema, field] of [
    [questionSchema.path("constraints").schema, "maximumFiles"],
    [answerSchema, "numberValue"],
    [assignmentSchema, "nextSequenceNumber"],
    [rosterSchema, "step"],
    [models.RegistrationCampaignModel.schema, "academicTermId"],
  ]) {
    for (const option of ["required", "validate", "min", "max"])
      assert.equal(schema.path(field).options[option], undefined);
  }
  assert.deepEqual(new models.FormSubmissionModel({}).answers, []);
});

test("campaign and assignment enums reject unsupported values", () => {
  const campaign = new models.RegistrationCampaignModel({
    name,
    purpose: "other",
    status: "active",
    windows: [
      {
        name,
        purpose: "other",
        reviewAssignment: {
          mode: "random",
          groups: [{ name, acceptNewAssignments: "sometimes" }],
        },
      },
    ],
  });
  const errors = campaign.validateSync().errors;
  for (const key of [
    "purpose",
    "status",
    "windows.0.purpose",
    "windows.0.reviewAssignment.mode",
    "windows.0.reviewAssignment.groups.0.acceptNewAssignments",
  ])
    assert.ok(errors[key], key);
});
