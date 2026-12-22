const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const net = require("node:net");
const { spawn } = require("node:child_process");
const mongoose = require("mongoose");
const models = require("../models");
const importCatalog = require("../services/ImportCatalog/importCatalogService");
const {
  executeImportBatch,
} = require("../services/ImportExecutor/importExecutorService");

let mongo;
let databaseDirectory;
let processOutput = "";

const newId = () => new mongoose.Types.ObjectId();

before(
  async () => {
    const binary =
      process.env.LIMS_TEST_MONGOD ||
      (process.platform === "win32"
        ? "C:\\Program Files\\MongoDB\\Server\\8.0\\bin\\mongod.exe"
        : "mongod");
    databaseDirectory = fs.mkdtempSync(
      path.join(os.tmpdir(), "lims-model-tests-"),
    );
    const socket = net.createServer();
    await new Promise((resolve, reject) => {
      socket.once("error", reject);
      socket.listen(0, "127.0.0.1", resolve);
    });
    const port = socket.address().port;
    await new Promise((resolve) => socket.close(resolve));
    mongo = spawn(
      binary,
      [
        "--dbpath",
        databaseDirectory,
        "--bind_ip",
        "127.0.0.1",
        "--port",
        String(port),
        "--noauth",
      ],
      { windowsHide: true, stdio: ["ignore", "pipe", "pipe"] },
    );
    let launchError;
    mongo.on("error", (error) => {
      launchError = error;
    });
    for (const stream of [mongo.stdout, mongo.stderr]) {
      stream.on("data", (chunk) => {
        processOutput = (processOutput + chunk).slice(-8000);
      });
    }
    try {
      await mongoose.connect(`mongodb://127.0.0.1:${port}/lims_models_test`, {
        serverSelectionTimeoutMS: 15000,
        autoIndex: false,
      });
      await Promise.all(
        Object.values(models).map((model) => model.createIndexes()),
      );
    } catch (error) {
      throw new Error(
        (launchError?.message || error.message) + "\n" + processOutput,
      );
    }
  },
  { timeout: 60000 },
);

after(async () => {
  await mongoose.disconnect();
  if (mongo && mongo.exitCode === null && mongo.pid) {
    const exited = new Promise((resolve) => mongo.once("exit", resolve));
    mongo.kill();
    await exited;
  }
  if (databaseDirectory) {
    const resolved = path.resolve(databaseDirectory);
    if (
      path.dirname(resolved) !== path.resolve(os.tmpdir()) ||
      !path.basename(resolved).startsWith("lims-model-tests-")
    ) {
      throw new Error("Refusing unsafe test cleanup");
    }
    fs.rmSync(resolved, {
      recursive: true,
      force: true,
      maxRetries: 5,
      retryDelay: 100,
    });
  }
});

test("model catalog matches the revised schema contract", async (t) => {
  await t.test("all references resolve and every schema has timestamps", () => {
    assert.equal(Object.keys(models).length, 102);
    assert.equal(models.AccountTokenModel, undefined);
    assert.equal(models.AuthenticationIdentityModel, undefined);
    assert.equal(models.AuthorizedSignatoryModel, undefined);
    assert.equal(models.MfaFactorModel, undefined);
    assert.equal(models.SignatureAssetModel, undefined);
    assert.equal(models.StaffProfileModel, undefined);
    assert.equal(models.MediaAssetModel, undefined);
    assert.equal(models.PositionModel, undefined);
    assert.equal(models.StructureModel, undefined);
    assert.equal(models.BusinessRuleModel, undefined);
    assert.equal(models.WorkflowModel, undefined);
    assert.equal(models.PlatformAuditModel, undefined);
    assert.equal(
      models.TenantMembershipModel.schema.path("staffProfileId"),
      undefined,
    );
    assert.equal(
      models.ImportRowModel.schema.path("result.staffProfileId"),
      undefined,
    );

    const inspect = (schema) =>
      schema.eachPath((_name, field) => {
        if (field.schema) inspect(field.schema);
        const reference = field.options.ref || field.caster?.options?.ref;
        if (reference) assert.ok(models[reference], reference);
      });

    for (const model of Object.values(models)) {
      assert.equal(model.schema.options.timestamps, true, model.modelName);
      assert.equal(model.schema.path("updatedBy"), undefined, model.modelName);
      inspect(model.schema);
    }
  });

  await t.test("all fields named status are closed enums", () => {
    for (const model of Object.values(models)) {
      model.schema.eachPath((name, field) => {
        if (name === "status" || name.endsWith(".status")) {
          assert.ok(field.enumValues.length > 0, `${model.modelName}.${name}`);
        }
      });
    }
    for (const field of ["courseEligible", "advisingEligible"]) {
      assert.deepEqual(models.UserPositionModel.schema.path(field).enumValues, [
        "yes",
        "no",
      ]);
      assert.equal(
        models.UserPositionModel.schema.path(field).defaultValue,
        "no",
      );
    }
  });

  await t.test("student identity and enrollment fields are separated", () => {
    assert.deepEqual(
      models.StudentIdentifierModel.schema.path("status").enumValues,
      ["active", "inactive"],
    );
    assert.ok(
      models.StudentIdentifierModel.schema
        .indexes()
        .some(
          ([keys]) =>
            keys.tenantId === 1 &&
            keys.studentId === 1 &&
            keys.status === 1 &&
            keys.validFrom === -1,
        ),
    );
    for (const field of ["studentNumber", "admissionDate", "studentStatus"]) {
      assert.equal(models.StudentModel.schema.path(field), undefined, field);
    }
    assert.equal(
      models.StudentProgramEnrollmentModel.schema.path("studentIdentifierId")
        .options.ref,
      "StudentIdentifierModel",
    );
    assert.equal(
      models.StudentProgramEnrollmentModel.schema.path("enrollmentGroupId")
        .options.ref,
      "StudentEnrollmentGroupModel",
    );
    assert.equal(
      models.StudentEnrollmentGroupModel.schema.path("type"),
      undefined,
    );
    assert.equal(
      models.StudentEnrollmentGroupModel.schema.path("groupTypeId").options.ref,
      "EnrollmentGroupTypeModel",
    );
    for (const field of ["admissionDate", "expectedFinishDate", "status"]) {
      assert.ok(models.StudentProgramEnrollmentModel.schema.path(field), field);
    }
    for (const field of ["admissionNumber", "cohortCode", "studyModeCode"]) {
      assert.equal(
        models.StudentProgramEnrollmentModel.schema.path(field),
        undefined,
        field,
      );
    }
    assert.equal(
      models.StudentProgramEnrollmentModel.schema.path("cohortId").options.ref,
      "CohortModel",
    );
    assert.equal(
      models.StudentProgramEnrollmentModel.schema.path("studyModeId").options
        .ref,
      "StudyModeModel",
    );
  });

  await t.test("media fields store paths directly", () => {
    const fields = [
      [models.StudentModel, "profilePictureAssetId"],
      [models.PersonModel, "profilePictureAssetId"],
      [models.PersonModel, "signature"],
      [models.LetterHeaderFooterVersionModel, "headerImagePath"],
      [models.LetterHeaderFooterVersionModel, "footerImagePath"],
      [models.LetterHeaderFooterVersionModel, "watermarkImagePath"],
      [models.IssuedDocumentModel, "generatedAssetId"],
      [models.ImportBatchModel, "fileAssetId"],
      [models.ImportBatchModel, "errorReportAssetId"],
    ];
    for (const [model, field] of fields) {
      assert.equal(model.schema.path(field).instance, "String", field);
      assert.equal(model.schema.path(field).options.ref, undefined, field);
    }
    assert.equal(
      models.CMSContentModel.schema.path("mediaAssetIds").caster.instance,
      "String",
    );
    assert.equal(
      models.IssuedDocumentModel.schema.path("signatories.signature").instance,
      "String",
    );
  });

  await t.test("form field types are limited to supported controls", () => {
    assert.deepEqual(
      models.FormDefinitionModel.schema.path("fields.type").enumValues,
      [
        "text",
        "description",
        "number",
        "date",
        "boolean",
        "select",
        "multiselect",
        "file",
      ],
    );
    assert.equal(models.SettingModel, undefined);
  });

  await t.test(
    "document revisions pin letterhead and use a public QR lookup ID",
    () => {
      const letterhead = models.LetterHeaderFooterVersionModel.schema;
      const issued = models.IssuedDocumentModel.schema;
      assert.equal(models.DocumentTemplateModel, undefined);
      assert.equal(letterhead.path("version").instance, "Number");
      assert.equal(
        letterhead.path("cohortIds").caster.options.ref,
        "CohortModel",
      );
      assert.equal(
        issued.path("letterHeaderFooterVersionId").options.ref,
        "LetterHeaderFooterVersionModel",
      );
      assert.equal(issued.path("templateId"), undefined);
      assert.ok(issued.path("contentFingerprint"));
      assert.ok(issued.path("verificationTokenEncrypted"));
      assert.equal(issued.path("verificationTokenHash").options.select, false);
      assert.equal(
        issued.path("verificationTokenEncrypted").options.select,
        false,
      );
      assert.ok(
        issued
          .indexes()
          .some(
            ([fields, options]) =>
              fields.verificationId === 1 && options.unique === true,
          ),
      );
      assert.equal(
        issued.indexes().some(([fields]) => fields.verificationTokenHash === 1),
        false,
      );
    },
  );

  await t.test(
    "import templates select catalog targets and stable field keys",
    () => {
      assert.equal(
        models.ImportTemplateModel.schema.path("targetId").options.ref,
        "ImportTargetModel",
      );
      assert.equal(models.ImportTemplateModel.schema.path("target"), undefined);
      assert.ok(models.ImportTemplateModel.schema.path("mappings.fieldKey"));
      assert.equal(
        models.ImportTemplateModel.schema.path("mappings.field"),
        undefined,
      );
      assert.ok(models.ImportTargetModel.schema.path("fields.label.en"));
      assert.equal(
        models.ImportTargetModel.schema.path("handlerKey"),
        undefined,
      );
      assert.equal(
        models.ImportRowModel.schema.path("result.records.model").instance,
        "String",
      );
      assert.deepEqual(
        models.ImportRowModel.schema.path("result.records.operation")
          .enumValues,
        ["created", "updated", "matched", "skipped"],
      );
      assert.ok(
        models.ImportTemplateModel.schema
          .indexes()
          .some(
            ([keys]) =>
              keys.tenantId === 1 && keys.targetId === 1 && keys.status === 1,
          ),
      );
    },
  );

  await t.test(
    "UserPosition stores appointments and temporary-delegate lookups",
    () => {
      assert.equal(
        models.UserPositionModel.schema.path("positionId"),
        undefined,
      );
      assert.equal(
        models.UserPositionModel.schema.path("isPrimary"),
        undefined,
      );
      for (const field of [
        "personId",
        "organizationUnitId",
        "name.en",
        "officialTitle.en",
        "status",
      ]) {
        assert.ok(models.UserPositionModel.schema.path(field), field);
      }
      const indexes = models.UserPositionModel.schema.indexes();
      assert.equal(
        models.UserPositionModel.schema.path("staffProfileId"),
        undefined,
      );
      assert.equal(
        models.UserPositionModel.schema.path("assignmentFunctions"),
        undefined,
      );
      assert.equal(
        models.UserPositionModel.schema.path("personId").options.ref,
        "PersonModel",
      );
      assert.deepEqual(
        models.UserPositionModel.schema.path("temporaryDelegateAssigned")
          .enumValues,
        ["yes", "no"],
      );
      assert.equal(
        models.UserPositionModel.schema.path("delegated_personnel").options.ref,
        "UserModel",
      );
      assert.equal(
        indexes.some(([keys]) =>
          Object.prototype.hasOwnProperty.call(keys, "positionId"),
        ),
        false,
      );
      assert.ok(
        indexes.some(
          ([keys]) =>
            keys.tenantId === 1 &&
            keys.personId === 1 &&
            keys.status === 1 &&
            keys.startDate === -1,
        ),
      );
      for (const field of ["courseEligible", "advisingEligible"]) {
        assert.ok(
          indexes.some(
            ([keys]) =>
              keys.tenantId === 1 &&
              keys[field] === 1 &&
              keys.status === 1 &&
              keys.organizationUnitId === 1,
          ),
        );
      }
      assert.ok(
        indexes.some(
          ([keys, options]) =>
            keys.tenantId === 1 &&
            keys.sourceSystem === 1 &&
            keys.externalId === 1 &&
            options.unique,
        ),
      );
      assert.ok(
        indexes.some(
          ([keys, options]) =>
            keys.tenantId === 1 &&
            keys.sourceSystem === 1 &&
            keys.externalPersonId === 1 &&
            !options.unique,
        ),
      );
      assert.ok(
        indexes.some(
          ([keys, options]) =>
            keys.tenantId === 1 &&
            keys.delegated_personnel === 1 &&
            keys.temporaryDelegateAssigned === 1 &&
            keys.status === 1 &&
            keys.endDate === 1 &&
            options.partialFilterExpression?.delegated_personnel?.$type ===
              "objectId",
        ),
      );
    },
  );

  await t.test("Delegation uses positions and user accounts", () => {
    const schema = models.DelegationModel.schema;
    for (const [field, reference] of [
      ["fromPosition", "UserPositionModel"],
      ["organizationUnitId", "OrganizationUnitModel"],
      ["delegator", "UserModel"],
      ["delegatee", "UserModel"],
    ]) {
      assert.equal(schema.path(field).options.ref, reference);
    }
    for (const field of [
      "fromMembershipId",
      "toMembershipId",
      "validFrom",
      "validUntil",
      "approvedBy",
    ]) {
      assert.equal(schema.path(field), undefined);
    }
    assert.deepEqual(schema.path("status").enumValues, [
      "pending",
      "rejected",
      "active",
      "revoked",
    ]);
    assert.ok(
      schema
        .indexes()
        .some(
          ([keys]) =>
            keys.tenantId === 1 &&
            keys.delegatee === 1 &&
            keys.status === 1 &&
            keys.startDate === 1 &&
            keys.endDate === 1,
        ),
    );
  });

  await t.test("existing permission schema choices remain intact", () => {
    assert.ok(models.PermissionCategoryModel.schema.path("name.en"));
    assert.ok(models.PermissionModel.schema.path("code_name"));
    assert.ok(models.PermissionModel.schema.path("category"));
    assert.deepEqual(
      models.PermissionModel.schema.path("isSensitivePermission").enumValues,
      ["yes", "no"],
    );
    assert.equal(new models.PermissionModel().isSensitivePermission, "no");
    assert.ok(models.GroupModel.schema.path("lstOfPrms"));
    assert.equal(models.PermissionModel.schema.path("code"), undefined);
    assert.equal(models.GroupModel.schema.path("permissionIds"), undefined);
    assert.equal(models.PlatformRoleModel, undefined);
    assert.equal(models.PlatformAccessModel, undefined);
    assert.equal(
      models.StaffAccessModel.schema.path("administrationLevel"),
      undefined,
    );
  });

  await t.test(
    "platform sessions support a device list and selective revocation",
    () => {
      const schema = models.PlatformSessionModel.schema;
      for (const field of [
        "deviceLabel",
        "deviceType",
        "browserName",
        "operatingSystem",
        "lastSeenAt",
        "tokenFamilyId",
        "revokedAt",
        "revokedBy",
        "revocationReason",
      ]) {
        assert.ok(schema.path(field), field);
      }
      assert.equal(schema.path("refreshTokenHash").options.select, false);
      assert.ok(
        schema
          .indexes()
          .some(
            ([keys]) =>
              keys.userId === 1 &&
              keys.revokedAt === 1 &&
              keys.expiresAt === 1 &&
              keys.lastSeenAt === -1,
          ),
      );
    },
  );

  await t.test(
    "global administration belongs to the account, not the person",
    () => {
      assert.deepEqual(
        models.UserModel.schema.path("isSuperAdmin").enumValues,
        ["yes", "no"],
      );
      assert.equal(new models.UserModel().isSuperAdmin, "no");
      assert.equal(models.PersonModel.schema.path("isSuperAdmin"), undefined);
      assert.equal(models.UserModel.schema.path("group"), undefined);
      assert.equal(models.UserModel.schema.path("addPrms"), undefined);
      assert.equal(models.UserModel.schema.path("restrictedPrms"), undefined);
    },
  );

  await t.test("password-change history uses yes/no values", () => {
    assert.equal(models.UserModel.schema.path("mustChangePassword"), undefined);
    assert.deepEqual(models.UserModel.schema.path("hasChangedPwd").enumValues, [
      "yes",
      "no",
    ]);
    assert.equal(new models.UserModel().hasChangedPwd, "no");
  });

  await t.test("workflow and choice schemas use the requested contract", () => {
    const definition = models.WorkflowDefinitionModel.schema;
    const instance = models.WorkflowInstanceModel.schema;
    assert.equal(definition.path("processKey"), undefined);
    assert.equal(definition.path("entryStepKey"), undefined);
    assert.equal(definition.path("steps.ruleId"), undefined);
    assert.equal(definition.path("steps.personId"), undefined);
    assert.equal(
      definition.path("steps.orgunitId").options.ref,
      "OrganizationUnitModel",
    );
    const task = models.WorkflowTaskModel.schema;
    assert.equal(task.path("personId"), undefined);
    assert.equal(task.path("orgunitId").options.ref, "OrganizationUnitModel");
    assert.ok(
      task
        .indexes()
        .some(
          ([keys]) =>
            keys.tenantId === 1 &&
            keys.orgunitId === 1 &&
            keys.status === 1 &&
            keys.dueAt === 1,
        ),
    );
    assert.deepEqual(definition.path("steps.documentRequirement").enumValues, [
      "not_required",
      "mandatory_on_approval",
      "mandatory_on_rejection",
      "mandatory_always",
    ]);
    assert.ok(definition.path("name.en"));
    assert.ok(definition.path("description.am"));
    assert.ok(definition.path("steps.role.en"));
    assert.ok(definition.path("steps.description.am"));
    assert.deepEqual(instance.path("status").enumValues, [
      "pending",
      "in_progress",
      "approved",
      "rejected",
    ]);
    const formSubmission = models.FormSubmissionModel.schema;
    assert.equal(formSubmission.path("data"), undefined);
    assert.equal(formSubmission.path("reason").instance, "String");
    assert.equal(formSubmission.path("attachmentEvidence").instance, "Array");
    assert.equal(
      models.ProgramPathwayVersionModel.schema.path("applicabilityRuleId"),
      undefined,
    );
    const exclusionSchema = models.PathwayChoiceWindowModel.schema.path(
      "excludedEnrollments",
    ).schema;
    assert.equal(
      exclusionSchema.path("enrollmentId").options.ref,
      "StudentProgramEnrollmentModel",
    );
    assert.ok(exclusionSchema.path("reason.en"));
    for (const field of [
      "excludedBy",
      "excludedAt",
      "approvalWorkflowInstanceId",
    ]) {
      assert.equal(exclusionSchema.path(field), undefined);
    }
    assert.equal(
      models.PathwayChoiceWindowModel.schema.path("timeZone"),
      undefined,
    );
    assert.equal(
      models.PathwayChoiceWindowModel.schema.path(
        "approvalWorkflowDefinitionId",
      ).options.ref,
      "WorkflowDefinitionModel",
    );
    assert.deepEqual(
      models.PathwayChoiceWindowModel.schema.path("status").enumValues,
      [
        "draft",
        "pending_approval",
        "published",
        "closed",
        "cancelled",
        "rejected",
      ],
    );
    assert.deepEqual(
      models.StudentPathwayChoiceModel.schema.path("status").enumValues,
      ["draft", "pending", "approved", "rejected"],
    );
    assert.equal(
      models.StudentPathwayChoiceModel.schema.path("formSubmissionId"),
      undefined,
    );
    assert.equal(
      instance.path("formSubmissionId").options.ref,
      "FormSubmissionModel",
    );
  });

  await t.test("one audit schema supports tenant and platform scopes", () => {
    const schema = models.AuditLogModel.schema;
    assert.deepEqual(schema.path("scope").enumValues, ["tenant", "platform"]);
    assert.equal(
      schema.path("targetTenantId").options.ref,
      "OrganizationModel",
    );
    assert.equal(schema.path("details").instance, "String");
    assert.equal(schema.path("metadata"), undefined);
  });
});

test("batch 3 persists forms, campaign review groups and indexed workflow routing", async (t) => {
  const tenantId = newId();
  const otherTenantId = newId();
  const creatorId = newId();
  const name = { en: "Batch 3 example", am: "የሦስተኛ ክፍል ምሳሌ" };
  const form = await models.FormDefinitionModel.create({
    tenantId,
    code: "registration_extra",
    name,
    status: "published",
    publishedAt: "2027-04-01",
    fields: [
      { key: "instructions", label: name, type: "description" },
      { key: "needs_housing", label: name, type: "boolean", required: true },
      {
        key: "contact",
        label: name,
        type: "select",
        options: [{ value: "phone", label: name }],
      },
      {
        key: "documents",
        label: name,
        type: "file",
        constraints: {
          allowedMimeTypes: ["application/pdf"],
          maximumFiles: 3,
          maximumFileSizeBytes: 5242880,
        },
      },
    ],
  });
  const units = await models.OrganizationUnitModel.insertMany([
    {
      tenantId,
      name: { en: "B3 Admission Office", am: "የቅበላ ቢሮ" },
      createdBy: creatorId,
    },
    {
      tenantId,
      name: { en: "B3 Engineering College", am: "የኢንጂነሪንግ ኮሌጅ" },
      createdBy: creatorId,
    },
  ]);
  const definition = await models.WorkflowDefinitionModel.create({
    tenantId,
    code: "b3_application_review",
    name,
    status: "published",
    steps: [
      { step: 1, orgunitId: units[0]._id },
      { step: 2, orgunitId: units[1]._id },
    ],
  });
  const publicationDefinition = await models.WorkflowDefinitionModel.create({
    tenantId,
    code: "b3_campaign_publication",
    name,
    status: "published",
    steps: [{ step: 1, orgunitId: units[1]._id }],
  });
  const positions = await models.UserPositionModel.insertMany(
    Array.from({ length: 12 }, (_value, index) => ({
      tenantId,
      personId: newId(),
      organizationUnitId: units[index % 2]._id,
      name,
      officialTitle: name,
    })),
  );
  const campaignId = newId();
  const publicationInstance = await models.WorkflowInstanceModel.create({
    tenantId,
    definitionId: publicationDefinition._id,
    subjectType: "RegistrationCampaignModel",
    subjectId: String(campaignId),
    idempotencyKey: "b3_publication",
    status: "approved",
  });
  const campaign = await models.RegistrationCampaignModel.create({
    _id: campaignId,
    tenantId,
    code: "engineering_initial_2027",
    name,
    purpose: "initial",
    status: "published",
    publishedAt: "2027-04-15",
    programIds: [newId(), newId()],
    cohortIds: [newId(), newId()],
    academicLevelIds: [newId()],
    studyModeIds: [newId(), newId()],
    campusIds: [newId(), newId()],
    approvalWorkflowDefinitionId: publicationDefinition._id,
    approvalWorkflowInstanceId: publicationInstance._id,
    sourceSystem: "b3_catalog",
    externalId: "campaign-v1",
    createdBy: creatorId,
    windows: [
      {
        name,
        purpose: "application",
        opensAt: "2027-05-01",
        closesAt: "2027-06-01",
        formDefinitionId: form._id,
        reviewAssignment: {
          mode: "balanced_groups",
          groups: Array.from({ length: 3 }, (_value, index) => ({
            name,
            workflowDefinitionId: definition._id,
            stepAssignments: [
              {
                step: 1,
                approverOrgUnitIds: [units[0]._id],
              },
              {
                step: 2,
                approverOrgUnitIds: [units[1]._id],
              },
            ],
          })),
        },
      },
    ],
  });
  const window = campaign.windows[0];

  await t.test(
    "campaign families and publication instances are unique within tenants",
    async () => {
      await assert.rejects(
        models.RegistrationCampaignModel.create({
          tenantId,
          code: campaign.code,
          name,
        }),
        (error) => error.code === 11000,
      );
      await models.RegistrationCampaignModel.create({
        tenantId: otherTenantId,
        code: campaign.code,
        name,
      });
      await assert.rejects(
        models.RegistrationCampaignModel.create({
          tenantId,
          code: "other_campaign",
          name,
          approvalWorkflowInstanceId: publicationInstance._id,
        }),
        (error) => error.code === 11000,
      );
      await models.RegistrationCampaignModel.create({
        tenantId: otherTenantId,
        code: "other_campaign",
        name,
        approvalWorkflowInstanceId: publicationInstance._id,
      });
    },
  );

  await t.test(
    "campaign provenance is optional and supplied identities remain tenant unique",
    async () => {
      await models.RegistrationCampaignModel.insertMany([
        { tenantId, code: "no_source_a", name },
        { tenantId, code: "no_source_b", name },
      ]);
      await assert.rejects(
        models.RegistrationCampaignModel.create({
          tenantId,
          code: "same_source",
          name,
          sourceSystem: campaign.sourceSystem,
          externalId: campaign.externalId,
        }),
        (error) => error.code === 11000,
      );
    },
  );

  await t.test(
    "typed answers and revision links preserve their original form version",
    async () => {
      const submission = await models.FormSubmissionModel.create({
        tenantId,
        definitionId: form._id,
        submittedBy: newId(),
        reason: "Additional information",
        attachmentEvidence: ["private/general.pdf"],
        status: "submitted",
        submittedAt: "2027-05-03",
        answers: [
          { fieldKey: "needs_housing", booleanValue: false },
          { fieldKey: "contact", optionValue: "phone" },
          { fieldKey: "documents", filePaths: ["private/support.pdf"] },
        ],
      });
      const v2 = await models.FormDefinitionModel.create({
        tenantId,
        code: form.code,
        version: 2,
        previousVersionId: form._id,
        name,
        fields: [
          ...form.fields.map((field) => field.toObject()),
          { key: "notes", label: name, type: "text" },
        ],
      });
      const revision = await models.FormSubmissionModel.create({
        tenantId,
        definitionId: v2._id,
        previousSubmissionId: submission._id,
        answers: [{ fieldKey: "notes", textValue: "Updated answers" }],
      });
      const historical = await models.FormSubmissionModel.findById(
        submission._id,
      ).populate("definitionId");
      assert.equal(historical.definitionId.version, 1);
      assert.equal(historical.definitionId.fields.length, 4);
      assert.equal(historical.definitionId.fields[2].options[0].value, "phone");
      assert.equal(historical.answers[0].booleanValue, false);
      assert.deepEqual(historical.answers[2].filePaths, [
        "private/support.pdf",
      ]);
      assert.equal(
        String(revision.previousSubmissionId),
        String(submission._id),
      );
      await assert.rejects(
        models.FormDefinitionModel.create({
          tenantId,
          code: form.code,
          version: 1,
          name,
        }),
        (error) => error.code === 11000,
      );
    },
  );

  await t.test(
    "multiple scope arrays and approver units populate with embedded group IDs",
    async () => {
      const saved = await models.RegistrationCampaignModel.findOne({
        tenantId,
        programIds: campaign.programIds[0],
        cohortIds: campaign.cohortIds[0],
      })
        .populate(
          "windows.reviewAssignment.groups.stepAssignments.approverOrgUnitIds",
        )
        .populate("windows.reviewAssignment.groups.workflowDefinitionId");
      assert.equal(saved.windows[0].reviewAssignment.groups.length, 3);
      const group = saved.windows[0].reviewAssignment.groups[0];
      assert.equal(
        String(group._id),
        String(window.reviewAssignment.groups[0]._id),
      );
      assert.equal(
        String(group.workflowDefinitionId.steps[0].orgunitId),
        String(units[0]._id),
      );
      assert.equal(
        String(group.stepAssignments[0].approverOrgUnitIds[0]._id),
        String(units[0]._id),
      );
      assert.equal(
        group.stepAssignments[0].approverOrgUnitIds[0].name.en,
        "B3 Admission Office",
      );
      assert.equal(saved.campusIds.length, 2);
      assert.equal(saved.studyModeIds.length, 2);
    },
  );

  // Fixture allocation is explicit: this is NOT a production dispatcher/transaction.
  const instances = [];
  for (let sequence = 0; sequence < 6; sequence += 1) {
    const group = window.reviewAssignment.groups[sequence % 3];
    instances.push(
      await models.WorkflowInstanceModel.create({
        tenantId,
        definitionId: group.workflowDefinitionId,
        subjectType: "AdmissionApplicationModel",
        subjectId: String(newId()),
        idempotencyKey: `b3_application_${sequence}`,
        currentStep: 1,
        reviewContext: {
          campaignId: campaign._id,
          campaignWindowId: window._id,
          reviewGroupId: group._id,
          assignmentSequence: sequence,
          assignedAt: "2027-05-03",
        },
      }),
    );
  }
  const task = await models.WorkflowTaskModel.create({
    tenantId,
    instanceId: instances[0]._id,
    step: 1,
    orgunitId: units[0]._id,
    reviewGroupId: window.reviewAssignment.groups[0]._id,
  });

  await t.test(
    "routing context supports group queues and preserves workflow idempotency",
    async () => {
      for (const group of window.reviewAssignment.groups) {
        assert.equal(
          await models.WorkflowInstanceModel.countDocuments({
            tenantId,
            "reviewContext.campaignId": campaign._id,
            "reviewContext.campaignWindowId": window._id,
            "reviewContext.reviewGroupId": group._id,
            status: "pending",
          }),
          2,
        );
      }
      await assert.rejects(
        models.WorkflowInstanceModel.create({
          tenantId,
          idempotencyKey: instances[0].idempotencyKey,
        }),
        (error) => error.code === 11000,
      );
      assert.equal(
        await models.WorkflowTaskModel.countDocuments({
          tenantId,
          reviewGroupId: task.reviewGroupId,
          orgunitId: units[0]._id,
          status: "pending",
          assignedMembershipId: null,
        }),
        1,
      );
    },
  );

  await t.test(
    "a guarded task claim has one winner and does not duplicate step tasks",
    async () => {
      const results = await Promise.all(
        [0, 2].map((index) =>
          models.WorkflowTaskModel.findOneAndUpdate(
            {
              tenantId,
              _id: task._id,
              status: "pending",
              assignedMembershipId: null,
            },
            {
              $set: {
                assignedMembershipId: newId(),
                assignedPositionId: positions[index]._id,
              },
              $inc: { __v: 1 },
            },
            { new: true },
          ),
        ),
      );
      assert.equal(results.filter(Boolean).length, 1);
      assert.ok(results.find(Boolean).assignedPositionId);
      await assert.rejects(
        models.WorkflowTaskModel.create({
          tenantId,
          instanceId: task.instanceId,
          step: 1,
        }),
        (error) => error.code === 11000,
      );
    },
  );

  await t.test(
    "atomic cursor increments persist without rewriting published unit selections",
    async () => {
      const path = "windows.$[window].reviewAssignment.nextSequenceNumber";
      await Promise.all(
        Array.from({ length: 6 }, () =>
          models.RegistrationCampaignModel.updateOne(
            { tenantId, _id: campaign._id, status: "published" },
            { $inc: { [path]: 1, __v: 1 } },
            { arrayFilters: [{ "window._id": window._id }] },
          ),
        ),
      );
      const saved = await models.RegistrationCampaignModel.findById(
        campaign._id,
      );
      assert.equal(saved.windows[0].reviewAssignment.nextSequenceNumber, 6);
      assert.equal(saved.windows[0].reviewAssignment.groups.length, 3);
      assert.equal(
        String(saved.windows[0].reviewAssignment.groups[0]._id),
        String(window.reviewAssignment.groups[0]._id),
      );
    },
  );

  await t.test(
    "new campaign revisions do not redirect existing workflow contexts",
    async () => {
      const next = await models.RegistrationCampaignModel.create({
        tenantId,
        code: campaign.code,
        version: 2,
        previousVersionId: campaign._id,
        name,
        purpose: "initial",
        windows: [
          {
            name,
            purpose: "application",
            reviewAssignment: {
              mode: "direct",
              workflowDefinitionId: definition._id,
            },
          },
        ],
      });
      const oldInstance = await models.WorkflowInstanceModel.findById(
        instances[0]._id,
      ).populate("reviewContext.campaignId");
      assert.equal(oldInstance.reviewContext.campaignId.version, 1);
      assert.equal(
        String(oldInstance.reviewContext.campaignWindowId),
        String(window._id),
      );
      assert.notEqual(String(next.windows[0]._id), String(window._id));
      assert.equal(String(next.previousVersionId), String(campaign._id));
    },
  );
});

test("batch 2 persists version families, scoped policies and historical student pins", async (t) => {
  const tenantId = newId();
  const otherTenantId = newId();
  const name = { en: "Batch 2 example", am: "የሁለተኛ ክፍል ምሳሌ" };
  const scale = await models.GradingScaleVersionModel.create({
    tenantId,
    code: "ug_regular",
    name,
    status: "active",
    validFrom: "2026-09-01",
    publishedAt: "2026-08-20",
    sourceSystem: "b2_catalog",
    externalId: "scale-v1",
    scoreRounding: { mode: "half_up", decimalPlaces: 2 },
    bands: [
      {
        label: "F",
        minimumScore: 0,
        maximumScore: 50,
        gradePoint: 0,
        isPassing: "no",
        countsTowardGpa: "yes",
      },
      {
        label: "P",
        minimumScore: 50,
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
  const policy = await models.AcademicPolicyVersionModel.create({
    tenantId,
    code: "ug_engineering_regular",
    name,
    status: "active",
    validFrom: "2026-09-01",
    publishedAt: "2026-08-25",
    sourceSystem: "b2_catalog",
    externalId: "policy-v1",
    gradingScaleVersionId: scale._id,
    organizationUnitId: newId(),
    programIds: [newId(), newId()],
    academicLevelIds: [newId(), newId()],
    studyModeIds: [newId(), newId()],
    campusIds: [newId(), newId()],
    creditLoadRules: {
      minimumCredits: 12,
      maximumCredits: 21,
      maximumCreditsWithApproval: 24,
      overloadWorkflowDefinitionId: newId(),
    },
    registrationRules: {
      advisorReviewForCustomSelection: "yes",
      advisorReviewForAddDrop: "yes",
      allowPriorPassForCorequisites: "yes",
    },
    standingRules: [
      {
        priority: 1,
        outcome: "probation",
        minimumCgpa: 0,
        maximumCgpa: 2,
        minimumCompletedTerms: 1,
      },
    ],
    progressionRules: [
      { targetStudyYear: 2, minimumEarnedCredits: 30, minimumCgpa: 2 },
    ],
    graduationRules: { minimumCgpa: 2, minimumMajorCgpa: 2 },
  });

  await t.test(
    "family versions are unique per tenant but repeat across tenants",
    async () => {
      for (const model of [
        models.GradingScaleVersionModel,
        models.AcademicPolicyVersionModel,
      ]) {
        const original =
          model === models.GradingScaleVersionModel ? scale : policy;
        await assert.rejects(
          model.create({ tenantId, code: original.code, name, version: 1 }),
          (error) => error.code === 11000,
        );
        await model.create({
          tenantId: otherTenantId,
          code: original.code,
          name,
          version: 1,
        });
      }
    },
  );

  await t.test(
    "optional provenance is partial and supplied identities are unique",
    async () => {
      for (const model of [
        models.GradingScaleVersionModel,
        models.AcademicPolicyVersionModel,
      ]) {
        const original =
          model === models.GradingScaleVersionModel ? scale : policy;
        await model.insertMany([
          { tenantId, code: "no_source_a", name },
          { tenantId, code: "no_source_b", name },
        ]);
        await assert.rejects(
          model.create({
            tenantId,
            code: "other_family",
            name,
            sourceSystem: original.sourceSystem,
            externalId: original.externalId,
          }),
          (error) => error.code === 11000,
        );
        await model.create({
          tenantId: otherTenantId,
          code: "other_family",
          name,
          sourceSystem: original.sourceSystem,
          externalId: original.externalId,
        });
      }
    },
  );

  await t.test(
    "all scope arrays and nested rules persist and have queryable indexes",
    async () => {
      const saved = await models.AcademicPolicyVersionModel.findOne({
        tenantId,
        programIds: policy.programIds[0],
        studyModeIds: policy.studyModeIds[0],
        campusIds: policy.campusIds[0],
      }).populate("gradingScaleVersionId");
      assert.equal(saved.gradingScaleVersionId.bands[0].countsTowardGpa, "yes");
      assert.equal(saved.creditLoadRules.maximumCreditsWithApproval, 24);
      assert.equal(saved.gpaRules.repeatHandling, "latest");
      assert.equal(saved.standingRules[0].outcome, "probation");
      assert.ok(saved.standingRules[0]._id);
      assert.ok(saved.progressionRules[0]._id);
      assert.equal(
        saved.gradingScaleVersionId.specialGrades[0].gradePoint,
        null,
      );
      assert.equal(saved.programIds.length, 2);
      assert.equal(saved.academicLevelIds.length, 2);
    },
  );

  const enrollment = await models.StudentProgramEnrollmentModel.create({
    tenantId,
    studentId: newId(),
    enrollmentNumber: "b2_hana_2026",
    programId: policy.programIds[0],
    academicPolicyVersionId: policy._id,
    status: "active",
  });
  const foundation = await models.StudentProgramPlacementModel.create({
    tenantId,
    enrollmentId: enrollment._id,
    programId: policy.programIds[0],
    academicPolicyVersionId: policy._id,
    status: "progressed",
    effectiveFrom: "2026-09-01",
    effectiveUntil: "2028-09-01",
  });
  const scaleV2 = await models.GradingScaleVersionModel.create({
    tenantId,
    code: scale.code,
    name,
    version: 2,
    previousVersionId: scale._id,
    status: "active",
    validFrom: "2028-09-01",
    bands: scale.bands.map((band) => ({ ...band.toObject(), _id: newId() })),
  });
  const policyV2 = await models.AcademicPolicyVersionModel.create({
    tenantId,
    code: policy.code,
    name,
    version: 2,
    previousVersionId: policy._id,
    gradingScaleVersionId: scaleV2._id,
    status: "active",
    validFrom: "2028-09-01",
    creditLoadRules: { minimumCredits: 12, maximumCredits: 20 },
  });
  const major = await models.StudentProgramPlacementModel.create({
    tenantId,
    enrollmentId: enrollment._id,
    previousPlacementId: foundation._id,
    programId: policy.programIds[1],
    academicPolicyVersionId: policyV2._id,
    status: "active",
    effectiveFrom: "2028-09-01",
  });

  await t.test(
    "new revisions and a later placement do not redirect admission history",
    async () => {
      const oldEnrollment = await models.StudentProgramEnrollmentModel.findById(
        enrollment._id,
      ).populate({
        path: "academicPolicyVersionId",
        populate: { path: "gradingScaleVersionId" },
      });
      const placements = await models.StudentProgramPlacementModel.find({
        tenantId,
        enrollmentId: enrollment._id,
      })
        .sort({ effectiveFrom: 1 })
        .populate({
          path: "academicPolicyVersionId",
          populate: { path: "gradingScaleVersionId" },
        });
      assert.equal(oldEnrollment.academicPolicyVersionId.version, 1);
      assert.equal(
        oldEnrollment.academicPolicyVersionId.gradingScaleVersionId.version,
        1,
      );
      assert.deepEqual(
        placements.map((record) => record.academicPolicyVersionId.version),
        [1, 2],
      );
      assert.equal(String(major.previousPlacementId), String(foundation._id));
      assert.equal(String(policyV2.previousVersionId), String(policy._id));
      assert.equal(String(scaleV2.previousVersionId), String(scale._id));
      assert.equal(
        (await models.AcademicPolicyVersionModel.findById(policy._id))
          .creditLoadRules.maximumCredits,
        21,
      );
    },
  );

  await t.test(
    "retiring a scale preserves existing populated references",
    async () => {
      scale.status = "retired";
      await scale.save();
      const historicalPolicy = await models.AcademicPolicyVersionModel.findById(
        policy._id,
      ).populate("gradingScaleVersionId");
      assert.equal(
        String(historicalPolicy.gradingScaleVersionId._id),
        String(scale._id),
      );
      assert.equal(historicalPolicy.gradingScaleVersionId.status, "retired");
    },
  );

  await t.test(
    "the existing one-active-placement index remains enforced",
    async () => {
      await assert.rejects(
        models.StudentProgramPlacementModel.create({
          tenantId,
          enrollmentId: enrollment._id,
          academicPolicyVersionId: policyV2._id,
          status: "active",
        }),
        (error) => error.code === 11000,
      );
    },
  );
});

test("batch 1 persists calendars, receiving credits, and preserved course history", async (t) => {
  const tenantId = newId();
  const otherTenantId = newId();
  const name = { en: "Batch 1 example", am: "የመጀመሪያ ክፍል ምሳሌ" };
  const year = await models.AcademicYearModel.create({
    tenantId,
    calendarCode: "b1_regular",
    code: "2026_2027",
    name,
    startDate: "2026-09-01",
    endDate: "2027-09-01",
    regularTermCount: 2,
  });

  await t.test(
    "year identifiers are unique within a tenant calendar",
    async () => {
      await assert.rejects(
        models.AcademicYearModel.create({
          tenantId,
          calendarCode: year.calendarCode,
          code: year.code,
          name,
        }),
        (error) => error.code === 11000,
      );
      await models.AcademicYearModel.create({
        tenantId,
        calendarCode: "b1_evening",
        code: year.code,
        name,
      });
      await models.AcademicYearModel.create({
        tenantId: otherTenantId,
        calendarCode: year.calendarCode,
        code: year.code,
        name,
      });
    },
  );

  await t.test(
    "regular slots are unique while additional periods remain independent",
    async () => {
      const term = await models.AcademicTermModel.create({
        tenantId,
        academicYearId: year._id,
        code: "s1",
        name,
        regularTermNumber: 1,
        startDate: "2026-09-01",
        endDate: "2027-02-01",
        events: [
          { name, hasDateRange: "no", date: "2026-09-21" },
          {
            name,
            hasDateRange: "yes",
            startDate: "2027-01-18",
            endDate: "2027-01-24",
          },
        ],
      });
      await assert.rejects(
        models.AcademicTermModel.create({
          tenantId,
          academicYearId: year._id,
          code: "duplicate_s1",
          name,
          regularTermNumber: 1,
        }),
        (error) => error.code === 11000,
      );
      for (const code of ["summer", "resit"]) {
        await models.AcademicTermModel.create({
          tenantId,
          academicYearId: year._id,
          code,
          name,
          isRegular: "no",
        });
      }
      const saved = await models.AcademicTermModel.findById(term._id).lean();
      assert.equal(saved.events[0].key, undefined);
      assert.ok(saved.events[0]._id);
      assert.equal(saved.events[1].date, undefined);
      assert.equal(
        saved.events[1].endDate.toISOString(),
        "2027-01-24T00:00:00.000Z",
      );
    },
  );

  const course = await models.CourseModel.create({
    tenantId,
    code: "b1_dyn201",
    organizationUnitId: newId(),
  });
  const v1 = await models.CourseVersionModel.create({
    tenantId,
    courseId: course._id,
    version: 1,
    name: { en: "Dynamics V1", am: "ዳይናሚክስ 1" },
    syllabusPath: "uploads/syllabi/b1-dynamics-v1.pdf",
  });
  course.currentVersionId = v1._id;
  await course.save();
  const programId = newId();
  const mechanical = await models.CurriculumVersionModel.create({
    tenantId,
    programId,
    code: "b1_mech_v1",
    seriesCode: "b1_regular",
    version: 1,
    name,
    status: "active",
    regularTermsPerStudyYear: 2,
    studyPeriods: [{ name, studyYear: 1, termNumber: 1, sequence: 1 }],
    requirements: [{ courseVersionId: v1._id, credits: 6 }],
  });
  const electrical = await models.CurriculumVersionModel.create({
    tenantId,
    programId: newId(),
    code: "b1_elec_v1",
    seriesCode: "b1_regular",
    name,
    status: "active",
    requirements: [{ courseVersionId: v1._id, credits: 4 }],
  });

  await t.test(
    "the same program can have version 1 of separate curriculum series",
    async () => {
      await models.CurriculumVersionModel.create({
        tenantId,
        programId,
        code: "b1_mech_evening_v1",
        seriesCode: "b1_evening",
        version: 1,
        name,
      });
      await assert.rejects(
        models.CurriculumVersionModel.create({
          tenantId,
          programId,
          code: "b1_conflict_v1",
          seriesCode: "b1_regular",
          version: 1,
          name,
        }),
        (error) => error.code === 11000,
      );
    },
  );

  await t.test(
    "current-pointer changes preserve pinned versions and receiving credits",
    async () => {
      const v2 = await models.CourseVersionModel.create({
        tenantId,
        courseId: course._id,
        version: 2,
        previousVersionId: v1._id,
        name: { en: "Dynamics V2", am: "ዳይናሚክስ 2" },
        syllabusPath: "uploads/syllabi/b1-dynamics-v2.pdf",
      });
      course.currentVersionId = v2._id;
      await course.save();
      const current = await models.CourseModel.findById(course._id).populate(
        "currentVersionId",
      );
      assert.equal(current.currentVersionId.name.en, "Dynamics V2");
      const historical = await models.CurriculumVersionModel.findById(
        mechanical._id,
      ).populate("requirements.courseVersionId");
      assert.equal(
        historical.requirements[0].courseVersionId.name.en,
        "Dynamics V1",
      );
      assert.equal(historical.requirements[0].credits, 6);
      assert.equal(historical.requirements[0].key, undefined);
      assert.equal(historical.requirements[0].studyPeriodKey, undefined);
      assert.ok(historical.requirements[0]._id);
      assert.ok(historical.studyPeriods[0]._id);
      assert.equal(historical.studyPeriods[0].key, undefined);
      const other = await models.CurriculumVersionModel.findById(
        electrical._id,
      );
      assert.equal(other.requirements[0].credits, 4);
      await assert.rejects(
        models.CourseVersionModel.create({
          tenantId,
          courseId: course._id,
          version: 2,
          name,
        }),
        (error) => error.code === 11000,
      );
    },
  );

  await t.test(
    "import source identity is tenant-scoped and optional",
    async () => {
      await models.CourseModel.create({
        tenantId,
        code: "b1_source",
        sourceSystem: "legacy",
        externalId: "dyn",
        createdBy: newId(),
      });
      await assert.rejects(
        models.CourseModel.create({
          tenantId,
          code: "b1_source_duplicate",
          sourceSystem: "legacy",
          externalId: "dyn",
        }),
        (error) => error.code === 11000,
      );
      await models.CourseModel.create({
        tenantId: otherTenantId,
        code: "b1_source",
        sourceSystem: "legacy",
        externalId: "dyn",
      });
    },
  );

  await t.test(
    "mandatory course categories, prerequisites, and corequisites survive persistence",
    async () => {
      const labCourseId = newId();
      const mathematicsId = newId();
      const physicsId = newId();
      const curriculum = await models.CurriculumVersionModel.create({
        tenantId,
        programId,
        code: "b1_mandatory_v2",
        seriesCode: "b1_regular",
        version: 2,
        name,
        requirements: [
          {
            courseVersionId: v1._id,
            credits: 3,
            courseCategory: "major_compulsory",
            corequisiteCourseIds: [labCourseId],
            prerequisites: [
              { courseId: mathematicsId },
              { courseId: physicsId },
            ],
          },
          {
            courseVersionId: newId(),
            credits: 3,
            courseCategory: "supporting_common",
          },
        ],
        completionRequirements: { minimumCredits: 120 },
      });
      const saved = await models.CurriculumVersionModel.findById(
        curriculum._id,
      ).lean();
      assert.equal(saved.requirements[0].courseCategory, "major_compulsory");
      assert.equal(saved.requirements[1].courseCategory, "supporting_common");
      assert.equal(
        String(saved.requirements[0].corequisiteCourseIds[0]),
        String(labCourseId),
      );
      assert.equal(saved.electiveGroups, undefined);
      assert.deepEqual(
        saved.requirements[0].prerequisites.map((item) =>
          String(item.courseId),
        ),
        [String(mathematicsId), String(physicsId)],
      );
      assert.equal(saved.requirements[0].prerequisiteGroups, undefined);
      assert.equal(saved.completionRequirements.minimumCredits, 120);
      assert.equal(saved.creditBasis, undefined);
    },
  );
});

test("revoking one platform device session leaves another signed in", async () => {
  const userId = newId();
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
  const [laptop, phone] = await models.PlatformSessionModel.create([
    {
      userId,
      sid: `laptop-${newId()}`,
      deviceLabel: "Office laptop",
      browserName: "Chrome",
      expiresAt,
    },
    {
      userId,
      sid: `phone-${newId()}`,
      deviceLabel: "Phone",
      deviceType: "mobile",
      expiresAt,
    },
  ]);

  await models.PlatformSessionModel.updateOne(
    { _id: laptop._id, userId, revokedAt: null },
    {
      $set: {
        revokedAt: new Date(),
        revokedBy: userId,
        revocationReason: "user_selected_device_logout",
      },
    },
  );

  const active = await models.PlatformSessionModel.find({
    userId,
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  });
  assert.deepEqual(
    active.map(({ _id }) => String(_id)),
    [String(phone._id)],
  );
});

test("form submissions keep a reason and multiple evidence paths", async () => {
  const submission = await models.FormSubmissionModel.create({
    tenantId: newId(),
    definitionId: newId(),
    submittedBy: newId(),
    reason: "Late choice requested after medical leave",
    attachmentEvidence: [
      "private/evidence/medical-letter.pdf",
      "private/evidence/approval-note.pdf",
    ],
  });
  assert.equal(submission.reason, "Late choice requested after medical leave");
  assert.deepEqual(submission.attachmentEvidence, [
    "private/evidence/medical-letter.pdf",
    "private/evidence/approval-note.pdf",
  ]);
});

test("shared identities remain tenant-scoped", async () => {
  const firstTenantId = newId();
  const secondTenantId = newId();
  const unrelatedTenantId = newId();
  const sharedPerson = await models.PersonModel.create({
    tenantIds: [firstTenantId, secondTenantId],
    name: { en: "Shared Lecturer", am: "የጋራ መምህር" },
    phoneNumbers: "+251911000099",
    email: "shared-lecturer@example.edu",
    gender: "female",
  });
  const sharedUser = await models.UserModel.create({
    personId: sharedPerson._id,
  });
  assert.equal(sharedUser.isSuperAdmin, "no");
  sharedUser.isSuperAdmin = "yes";
  await sharedUser.save();
  assert.equal(
    (await models.UserModel.findById(sharedUser._id)).isSuperAdmin,
    "yes",
  );
  await models.TenantMembershipModel.create({
    tenantId: firstTenantId,
    userId: sharedUser._id,
  });
  await models.TenantMembershipModel.create({
    tenantId: secondTenantId,
    userId: sharedUser._id,
  });
  assert.equal(
    await models.PersonModel.countDocuments({
      _id: sharedPerson._id,
      tenantIds: firstTenantId,
    }),
    1,
  );
  assert.equal(String(sharedUser.personId), String(sharedPerson._id));
  assert.equal(models.UserModel.schema.path("tenantIds"), undefined);
  assert.equal(
    models.UserModel.schema
      .indexes()
      .some(([, options]) => options.name === "user_tenant_lookup"),
    false,
  );
  assert.equal(
    await models.TenantMembershipModel.countDocuments({
      tenantId: secondTenantId,
      userId: sharedUser._id,
    }),
    1,
  );
  assert.equal(
    await models.PersonModel.countDocuments({
      _id: sharedPerson._id,
      tenantIds: unrelatedTenantId,
    }),
    0,
  );
  assert.equal(
    await models.TenantMembershipModel.countDocuments({
      tenantId: unrelatedTenantId,
      userId: sharedUser._id,
    }),
    0,
  );
});

test("tenant and platform audit records share one scoped model", async () => {
  const tenantId = newId();
  const tenantAudit = await models.AuditLogModel.create({
    tenantId,
    action: "pathway_window_published",
    entityType: "PathwayChoiceWindowModel",
    entityId: String(newId()),
    details: "Registrar published the Electrical choice window.",
  });
  const platformAudit = await models.AuditLogModel.create({
    scope: "platform",
    targetTenantId: tenantId,
    action: "tenant_access_changed",
    entityType: "OrganizationModel",
    entityId: String(tenantId),
    details: "Platform administrator changed tenant access.",
  });
  assert.equal(tenantAudit.scope, "tenant");
  assert.equal(
    tenantAudit.details,
    "Registrar published the Electrical choice window.",
  );
  assert.equal(platformAudit.scope, "platform");
  assert.equal(platformAudit.tenantId, undefined);
  assert.equal(
    await models.AuditLogModel.countDocuments({ scope: "tenant", tenantId }),
    1,
  );
  assert.equal(
    await models.AuditLogModel.countDocuments({
      scope: "platform",
      targetTenantId: tenantId,
    }),
    1,
  );
});

test("one student supports shared identifiers, later admissions, and appointments", async (t) => {
  const actorId = newId();
  const tenant = await models.OrganizationModel.create({
    name: { en: "Example University", am: "ምሳሌ ዩኒቨርሲቲ" },
    createdBy: actorId,
  });
  const person = await models.PersonModel.create({
    tenantIds: [tenant._id],
    name: { en: "Hana Abebe", am: "ሀና አበበ" },
    phoneNumbers: "+251911000001",
    email: "hana@example.edu",
    gender: "female",
    profilePictureAssetId: "uploads/profiles/hana-staff.jpg",
  });
  const user = await models.UserModel.create({ personId: person._id });
  const student = await models.StudentModel.create({
    tenantId: tenant._id,
    personId: person._id,
    profilePictureAssetId: "uploads/profiles/hana.jpg",
    sourceSystem: "legacy_sis",
    externalId: "person-student-77",
  });
  await models.TenantMembershipModel.create({
    tenantId: tenant._id,
    userId: user._id,
    studentId: student._id,
  });
  const staffPosition = await models.UserPositionModel.create({
    tenantId: tenant._id,
    personId: person._id,
    name: { en: "Computer Science Lecturer", am: "የኮምፒውተር ሳይንስ መምህር" },
    officialTitle: { en: "Lecturer", am: "መምህር" },
    courseEligible: "yes",
    advisingEligible: "yes",
    sourceSystem: "legacy_hr",
    externalPersonId: "employee-42",
    externalId: "appointment-42",
  });

  const sharedNumber = await models.StudentIdentifierModel.create({
    tenantId: tenant._id,
    studentId: student._id,
    studentNumber: "000123",
    numberPolicy: "enrollment_group",
    sourceSystem: "legacy_sis",
    externalId: "student-number-123",
  });
  const degreeType = await models.ProgramTypeModel.create({
    name: { en: "Degree", am: "ዲግሪ" },
  });
  const fastTrackType = await models.EnrollmentGroupTypeModel.create({
    tenantId: tenant._id,
    code: "fast_track",
    name: { en: "Fast track", am: "ፈጣን መንገድ" },
  });
  await assert.rejects(
    models.EnrollmentGroupTypeModel.create({
      tenantId: tenant._id,
      code: "fast_track",
      name: { en: "Duplicate fast track", am: "የተደጋጋሚ ፈጣን መንገድ" },
    }),
    { code: 11000 },
  );
  const undergraduateLevel = await models.AcademicLevelModel.create({
    name: { en: "Undergraduate", am: "የመጀመሪያ ዲግሪ" },
    levelCode: "UG",
    levelNumber: 1,
    createdBy: actorId,
  });
  const postgraduateLevel = await models.AcademicLevelModel.create({
    name: { en: "Postgraduate", am: "የሁለተኛ ዲግሪ" },
    levelCode: "PG",
    levelNumber: 2,
    createdBy: actorId,
  });
  const phdLevel = await models.AcademicLevelModel.create({
    name: { en: "Doctoral", am: "የዶክትሬት ዲግሪ" },
    levelCode: "PHD",
    levelNumber: 3,
    createdBy: actorId,
  });
  const fastTrack = await models.StudentEnrollmentGroupModel.create({
    tenantId: tenant._id,
    studentId: student._id,
    code: "hana-ug-pg-fast-track",
    groupTypeId: fastTrackType._id,
    studentNumberPolicy: "shared",
  });
  const groupWithType = await models.StudentEnrollmentGroupModel.findById(
    fastTrack._id,
  ).populate("groupTypeId");
  assert.equal(groupWithType.groupTypeId.code, "fast_track");
  const undergraduate = await models.ProgramModel.create({
    tenantId: tenant._id,
    code: "bsc-cs",
    name: { en: "Computer Science BSc", am: "ኮምፒውተር ሳይንስ ቢኤስሲ" },
    academicLevels: [undergraduateLevel._id],
    programType: degreeType._id,
  });
  const postgraduate = await models.ProgramModel.create({
    tenantId: tenant._id,
    code: "msc-cs",
    name: { en: "Computer Science MSc", am: "ኮምፒውተር ሳይንስ ኤምኤስሲ" },
    academicLevels: [postgraduateLevel._id],
    programType: degreeType._id,
  });
  const integrated = await models.ProgramModel.create({
    tenantId: tenant._id,
    code: "integrated-ug-pg",
    name: { en: "Integrated Computer Science", am: "የተቀናጀ ኮምፒውተር ሳይንስ" },
    academicLevels: [undergraduateLevel._id, postgraduateLevel._id],
    programType: degreeType._id,
  });
  const ugCurriculum = await models.CurriculumVersionModel.create({
    tenantId: tenant._id,
    programId: undergraduate._id,
    code: "2026",
    name: { en: "Computer Science 2026", am: "ኮምፒውተር ሳይንስ 2026" },
  });
  const pgCurriculum = await models.CurriculumVersionModel.create({
    tenantId: tenant._id,
    programId: postgraduate._id,
    code: "2026",
    name: { en: "Computer Science MSc 2026", am: "ኮምፒውተር ሳይንስ 2026" },
  });
  const enrollments = await models.StudentProgramEnrollmentModel.insertMany([
    {
      tenantId: tenant._id,
      studentId: student._id,
      studentIdentifierId: sharedNumber._id,
      enrollmentGroupId: fastTrack._id,
      enrollmentNumber: "UG-2026-00123",
      programId: undergraduate._id,
      curriculumVersionId: ugCurriculum._id,
      admissionDate: new Date("2026-09-01"),
      expectedFinishDate: new Date("2029-06-30"),
      status: "active",
    },
    {
      tenantId: tenant._id,
      studentId: student._id,
      studentIdentifierId: sharedNumber._id,
      enrollmentGroupId: fastTrack._id,
      enrollmentNumber: "PG-2028-00123",
      programId: postgraduate._id,
      curriculumVersionId: pgCurriculum._id,
      admissionDate: new Date("2028-09-01"),
      expectedFinishDate: new Date("2030-06-30"),
      status: "active",
    },
  ]);

  await t.test(
    "one identifier can be shared by linked program enrollments",
    async () => {
      const linked = await models.StudentProgramEnrollmentModel.find({
        tenantId: tenant._id,
        enrollmentGroupId: fastTrack._id,
      });
      assert.equal(linked.length, 2);
      assert.ok(
        linked.every(
          (enrollment) =>
            String(enrollment.studentIdentifierId) === String(sharedNumber._id),
        ),
      );
      assert.deepEqual(
        integrated.academicLevels.map(String),
        [undergraduateLevel._id, postgraduateLevel._id].map(String),
      );
    },
  );

  await t.test(
    "a later admission can use a different number and dates",
    async () => {
      const laterNumber = await models.StudentIdentifierModel.create({
        tenantId: tenant._id,
        studentId: student._id,
        studentNumber: "PHD-2033-0044",
        numberPolicy: "program_specific",
      });
      const phd = await models.ProgramModel.create({
        tenantId: tenant._id,
        code: "phd-cs",
        name: { en: "Computer Science PhD", am: "ኮምፒውተር ሳይንስ ፒኤችዲ" },
        academicLevels: [phdLevel._id],
        programType: degreeType._id,
      });
      const phdCurriculum = await models.CurriculumVersionModel.create({
        tenantId: tenant._id,
        programId: phd._id,
        code: "2033",
        name: { en: "Computer Science PhD 2033", am: "ኮምፒውተር ሳይንስ ፒኤችዲ 2033" },
      });
      const laterEnrollment = await models.StudentProgramEnrollmentModel.create(
        {
          tenantId: tenant._id,
          studentId: student._id,
          studentIdentifierId: laterNumber._id,
          enrollmentNumber: "PHD-2033-0044",
          programId: phd._id,
          curriculumVersionId: phdCurriculum._id,
          admissionDate: new Date("2033-09-01"),
          expectedFinishDate: new Date("2037-06-30"),
          status: "admitted",
        },
      );
      assert.notEqual(
        String(laterEnrollment.studentIdentifierId),
        String(sharedNumber._id),
      );
      assert.equal(laterEnrollment.admissionDate.getUTCFullYear(), 2033);
      assert.equal(laterEnrollment.expectedFinishDate.getUTCFullYear(), 2037);
    },
  );

  await t.test(
    "withdrawing from one program does not alter another",
    async () => {
      enrollments[0].status = "withdrawn";
      enrollments[0].endDate = new Date("2027-02-01");
      await enrollments[0].save();
      const other = await models.StudentProgramEnrollmentModel.findById(
        enrollments[1]._id,
      );
      const loadedPosition = await models.UserPositionModel.findById(
        staffPosition._id,
      );
      assert.equal(other.status, "active");
      assert.equal(loadedPosition.status, "active");
    },
  );

  await t.test(
    "student numbers remain tenant-unique and preserve zeros",
    async () => {
      assert.equal(sharedNumber.studentNumber, "000123");
      await assert.rejects(
        models.StudentIdentifierModel.create({
          tenantId: tenant._id,
          studentId: student._id,
          studentNumber: "000123",
        }),
        { code: 11000 },
      );
    },
  );

  await t.test(
    "the same person has a student profile and a teaching appointment",
    async () => {
      assert.equal(
        await models.StudentModel.countDocuments({
          tenantId: tenant._id,
          personId: person._id,
        }),
        1,
      );
      assert.equal(
        await models.UserPositionModel.countDocuments({
          tenantId: tenant._id,
          personId: person._id,
        }),
        1,
      );
      const membership = await models.TenantMembershipModel.findOne({
        tenantId: tenant._id,
        userId: user._id,
      });
      assert.equal(String(membership.studentId), String(student._id));
      assert.equal(membership.staffProfileId, undefined);
      assert.equal(staffPosition.courseEligible, "yes");
      assert.equal(staffPosition.advisingEligible, "yes");
    },
  );

  await t.test(
    "one imported person can hold differently eligible appointments",
    async () => {
      const advisingPosition = await models.UserPositionModel.create({
        tenantId: tenant._id,
        personId: person._id,
        name: { en: "Academic Adviser", am: "አካዳሚክ አማካሪ" },
        officialTitle: { en: "Adviser", am: "አማካሪ" },
        advisingEligible: "yes",
        sourceSystem: "legacy_hr",
        externalPersonId: "employee-42",
        externalId: "appointment-43",
      });
      assert.equal(advisingPosition.courseEligible, "no");
      assert.equal(
        await models.UserPositionModel.countDocuments({
          tenantId: tenant._id,
          personId: person._id,
          courseEligible: "yes",
          status: "active",
        }),
        1,
      );
      assert.equal(
        await models.UserPositionModel.countDocuments({
          tenantId: tenant._id,
          sourceSystem: "legacy_hr",
          externalPersonId: "employee-42",
        }),
        2,
      );
      await assert.rejects(
        models.UserPositionModel.create({
          tenantId: tenant._id,
          personId: person._id,
          name: { en: "Duplicate", am: "የተደጋገመ" },
          officialTitle: { en: "Duplicate", am: "የተደጋገመ" },
          sourceSystem: "legacy_hr",
          externalPersonId: "employee-42",
          externalId: "appointment-43",
        }),
        { code: 11000 },
      );
    },
  );
});

test("Engineering foundation, major, and specialization keep one admission", async () => {
  const tenant = await models.OrganizationModel.create({
    name: { en: "Engineering University", am: "የኢንጂነሪንግ ዩኒቨርሲቲ" },
    createdBy: newId(),
  });
  const person = await models.PersonModel.create({
    name: { en: "Meron Tesfaye", am: "ሜሮን ተስፋዬ" },
    phoneNumbers: "+251911000002",
    email: "meron@example.edu",
    gender: "female",
  });
  const student = await models.StudentModel.create({
    tenantId: tenant._id,
    personId: person._id,
  });
  const identifier = await models.StudentIdentifierModel.create({
    tenantId: tenant._id,
    studentId: student._id,
    studentNumber: "ENG-00025",
    numberPolicy: "institution_lifetime",
  });
  const type = await models.ProgramTypeModel.create({
    name: { en: "Engineering degree", am: "የኢንጂነሪንግ ዲግሪ" },
  });
  const level = await models.AcademicLevelModel.create({
    name: { en: "Engineering undergraduate", am: "የመጀመሪያ ዲግሪ ኢንጂነሪንግ" },
    levelCode: "ENGUG",
    levelNumber: 10,
    createdBy: newId(),
  });
  const catalog = {
    tenantId: tenant._id,
    academicLevels: [level._id],
    programType: type._id,
  };
  const engineering = await models.ProgramModel.create({
    ...catalog,
    code: "engineering",
    name: { en: "Engineering", am: "ኢንጂነሪንግ" },
    isAwardDestination: "no",
  });
  const electrical = await models.ProgramModel.create({
    ...catalog,
    code: "electrical",
    name: { en: "Electrical Engineering", am: "ኤሌክትሪካል ኢንጂነሪንግ" },
    isAwardDestination: "no",
  });
  const mechanical = await models.ProgramModel.create({
    ...catalog,
    code: "mechanical",
    name: { en: "Mechanical Engineering", am: "ሜካኒካል ኢንጂነሪንግ" },
    isAwardDestination: "yes",
  });
  const power = await models.ProgramModel.create({
    ...catalog,
    code: "electrical-power",
    name: {
      en: "Electrical Engineering: Power Systems",
      am: "ኤሌክትሪካል ኢንጂነሪንግ ፓወር ሲስተምስ",
    },
    isAwardDestination: "yes",
  });
  const engineeringCurriculum = await models.CurriculumVersionModel.create({
    tenantId: tenant._id,
    programId: engineering._id,
    code: "2026",
    name: { en: "Engineering 2026", am: "ኢንጂነሪንግ 2026" },
  });
  const electricalCurriculum = await models.CurriculumVersionModel.create({
    tenantId: tenant._id,
    programId: electrical._id,
    code: "2028",
    name: { en: "Electrical 2028", am: "ኤሌክትሪካል 2028" },
  });
  const powerCurriculum = await models.CurriculumVersionModel.create({
    tenantId: tenant._id,
    programId: power._id,
    code: "2029",
    name: { en: "Power 2029", am: "ፓወር 2029" },
  });
  const cohort = await models.CohortModel.create({
    tenantId: tenant._id,
    code: "engineering-2026-september",
    name: { en: "Engineering September 2026", am: "ኢንጂነሪንግ መስከረም 2026" },
    startDate: new Date("2026-09-01"),
    endDate: new Date("2026-09-30"),
  });
  const studyMode = await models.StudyModeModel.create({
    tenantId: tenant._id,
    code: "regular",
    name: { en: "Regular full-time study", am: "መደበኛ የሙሉ ጊዜ ትምህርት" },
  });
  const pathwayVersion = await models.ProgramPathwayVersionModel.create({
    tenantId: tenant._id,
    entryProgramId: engineering._id,
    decisionProgramId: engineering._id,
    version: 1,
    status: "published",
    validFrom: new Date("2026-09-01"),
    publishedAt: new Date("2026-08-01"),
  });
  const specializationVersion = await models.ProgramPathwayVersionModel.create({
    tenantId: tenant._id,
    entryProgramId: engineering._id,
    decisionProgramId: electrical._id,
    version: 1,
    status: "published",
    validFrom: new Date("2026-09-01"),
  });
  const enrollment = await models.StudentProgramEnrollmentModel.create({
    tenantId: tenant._id,
    studentId: student._id,
    studentIdentifierId: identifier._id,
    enrollmentNumber: "ENG-2026-00025",
    programId: engineering._id,
    curriculumVersionId: engineeringCurriculum._id,
    pathwayVersionId: pathwayVersion._id,
    admissionDate: new Date("2026-09-01"),
    cohortId: cohort._id,
    studyModeId: studyMode._id,
    status: "active",
  });
  const withCatalogs = await models.StudentProgramEnrollmentModel.findById(
    enrollment._id,
  ).populate("cohortId studyModeId");
  assert.equal(withCatalogs.cohortId.code, "engineering-2026-september");
  assert.equal(withCatalogs.studyModeId.name.en, "Regular full-time study");
  await assert.rejects(
    models.CohortModel.create({
      tenantId: tenant._id,
      code: "engineering-2026-september",
      name: { en: "Duplicate Engineering cohort", am: "የተደጋጋሚ ኢንጂነሪንግ" },
      startDate: new Date("2026-09-01"),
      endDate: new Date("2026-09-30"),
    }),
    { code: 11000 },
  );
  const toElectrical = await models.ProgramPathwayModel.create({
    tenantId: tenant._id,
    versionId: pathwayVersion._id,
    fromProgramId: engineering._id,
    toProgramId: electrical._id,
  });
  await models.ProgramPathwayModel.create({
    tenantId: tenant._id,
    versionId: pathwayVersion._id,
    fromProgramId: engineering._id,
    toProgramId: mechanical._id,
  });
  const toPower = await models.ProgramPathwayModel.create({
    tenantId: tenant._id,
    versionId: specializationVersion._id,
    fromProgramId: electrical._id,
    toProgramId: power._id,
  });
  const options = await models.ProgramPathwayModel.find({
    tenantId: tenant._id,
    versionId: pathwayVersion._id,
    fromProgramId: engineering._id,
  });
  assert.equal(options.length, 2);

  const foundation = await models.StudentProgramPlacementModel.create({
    tenantId: tenant._id,
    enrollmentId: enrollment._id,
    programId: engineering._id,
    curriculumVersionId: engineeringCurriculum._id,
    effectiveFrom: new Date("2026-09-01"),
  });
  foundation.status = "progressed";
  foundation.effectiveUntil = new Date("2028-06-30");
  await foundation.save();

  const major = await models.StudentProgramPlacementModel.create({
    tenantId: tenant._id,
    enrollmentId: enrollment._id,
    programId: electrical._id,
    curriculumVersionId: electricalCurriculum._id,
    previousPlacementId: foundation._id,
    pathwayId: toElectrical._id,
    decisionAt: new Date("2028-07-01"),
    effectiveFrom: new Date("2028-09-01"),
  });
  major.status = "progressed";
  major.effectiveUntil = new Date("2029-06-30");
  await major.save();

  const specialization = await models.StudentProgramPlacementModel.create({
    tenantId: tenant._id,
    enrollmentId: enrollment._id,
    programId: power._id,
    curriculumVersionId: powerCurriculum._id,
    previousPlacementId: major._id,
    pathwayId: toPower._id,
    decisionAt: new Date("2029-07-01"),
    effectiveFrom: new Date("2029-09-01"),
  });
  const history = await models.StudentProgramPlacementModel.find({
    tenantId: tenant._id,
    enrollmentId: enrollment._id,
  }).sort({ effectiveFrom: 1 });

  assert.deepEqual(
    history.map((placement) => placement.status),
    ["progressed", "progressed", "active"],
  );
  assert.equal(String(specialization.previousPlacementId), String(major._id));
  assert.equal(String(specialization.pathwayId), String(toPower._id));
  assert.equal(
    String(specialization.curriculumVersionId),
    String(powerCurriculum._id),
  );
  assert.equal(String(toPower.versionId), String(specializationVersion._id));
  assert.equal(
    specialization.decisionAt.toISOString(),
    "2029-07-01T00:00:00.000Z",
  );
  assert.equal(String(enrollment.pathwayVersionId), String(pathwayVersion._id));
  assert.equal(engineering.isAwardDestination, "no");
  assert.equal(power.isAwardDestination, "yes");
  assert.equal(
    await models.StudentProgramEnrollmentModel.countDocuments({
      tenantId: tenant._id,
      studentId: student._id,
    }),
    1,
  );
  assert.equal(
    String(
      (await models.StudentProgramEnrollmentModel.findById(enrollment._id))
        .programId,
    ),
    String(engineering._id),
  );
  await assert.rejects(
    models.StudentProgramPlacementModel.create({
      tenantId: tenant._id,
      enrollmentId: enrollment._id,
      programId: mechanical._id,
      status: "active",
    }),
    { code: 11000 },
  );
});

test("a mid-semester pathway revision changes undecided choices but preserves approved history", async () => {
  const tenant = await models.OrganizationModel.create({
    name: { en: "Pathway University", am: "የመንገድ ዩኒቨርሲቲ" },
    createdBy: newId(),
  });
  const people = await models.PersonModel.insertMany([
    {
      name: { en: "Old Cohort Student", am: "የቀድሞ ተማሪ" },
      phoneNumbers: "+251911000003",
      email: "old-cohort@example.edu",
      gender: "female",
    },
    {
      name: { en: "New Cohort Student", am: "አዲስ ተማሪ" },
      phoneNumbers: "+251911000004",
      email: "new-cohort@example.edu",
      gender: "female",
    },
  ]);
  const students = await models.StudentModel.insertMany(
    people.map((person) => ({ tenantId: tenant._id, personId: person._id })),
  );
  const type = await models.ProgramTypeModel.create({
    name: { en: "Pathway engineering degree", am: "የመንገድ ኢንጂነሪንግ ዲግሪ" },
  });
  const level = await models.AcademicLevelModel.create({
    name: { en: "Pathway undergraduate", am: "የመንገድ የመጀመሪያ ዲግሪ" },
    levelCode: "PATHUG",
    levelNumber: 11,
    createdBy: newId(),
  });
  const programFields = {
    tenantId: tenant._id,
    academicLevels: [level._id],
    programType: type._id,
  };
  const entry = await models.ProgramModel.create({
    ...programFields,
    code: "engineering",
    name: { en: "Engineering", am: "ኢንጂነሪንግ" },
    isAwardDestination: "no",
  });
  const electrical = await models.ProgramModel.create({
    ...programFields,
    code: "electrical",
    name: { en: "Electrical Engineering", am: "ኤሌክትሪካል ኢንጂነሪንግ" },
  });
  const mechanical = await models.ProgramModel.create({
    ...programFields,
    code: "mechanical",
    name: { en: "Mechanical Engineering", am: "ሜካኒካል ኢንጂነሪንግ" },
  });
  const power = await models.ProgramModel.create({
    ...programFields,
    code: "power",
    name: { en: "Power Systems", am: "ፓወር ሲስተምስ" },
  });
  const control = await models.ProgramModel.create({
    ...programFields,
    code: "control",
    name: { en: "Control Systems", am: "ኮንትሮል ሲስተምስ" },
  });
  const electronics = await models.ProgramModel.create({
    ...programFields,
    code: "electronics",
    name: { en: "Electronics Engineering", am: "ኤሌክትሮኒክስ ኢንጂነሪንግ" },
  });
  const firstVersion = await models.ProgramPathwayVersionModel.create({
    tenantId: tenant._id,
    entryProgramId: entry._id,
    decisionProgramId: entry._id,
    version: 1,
    status: "published",
    validFrom: new Date("2026-09-01"),
  });
  const oldEdge = await models.ProgramPathwayModel.create({
    tenantId: tenant._id,
    versionId: firstVersion._id,
    fromProgramId: entry._id,
    toProgramId: electrical._id,
  });
  const oldEnrollment = await models.StudentProgramEnrollmentModel.create({
    tenantId: tenant._id,
    studentId: students[0]._id,
    enrollmentNumber: "ENG-OLD-001",
    programId: entry._id,
    pathwayVersionId: firstVersion._id,
    admissionDate: new Date("2026-09-01"),
    status: "active",
  });
  const oldFoundation = await models.StudentProgramPlacementModel.create({
    tenantId: tenant._id,
    enrollmentId: oldEnrollment._id,
    programId: entry._id,
    effectiveFrom: new Date("2026-09-01"),
  });

  firstVersion.status = "retired";
  firstVersion.validUntil = new Date("2027-01-31");
  firstVersion.retiredAt = new Date("2027-02-01");
  await firstVersion.save();
  const secondVersion = await models.ProgramPathwayVersionModel.create({
    tenantId: tenant._id,
    entryProgramId: entry._id,
    decisionProgramId: entry._id,
    version: 2,
    supersedesVersionId: firstVersion._id,
    status: "published",
    validFrom: new Date("2027-02-01"),
  });
  const newEdge = await models.ProgramPathwayModel.create({
    tenantId: tenant._id,
    versionId: secondVersion._id,
    fromProgramId: entry._id,
    toProgramId: mechanical._id,
  });
  const newEnrollment = await models.StudentProgramEnrollmentModel.create({
    tenantId: tenant._id,
    studentId: students[1]._id,
    enrollmentNumber: "ENG-NEW-001",
    programId: entry._id,
    pathwayVersionId: secondVersion._id,
    admissionDate: new Date("2027-02-02"),
    status: "active",
  });

  const eligibleEdges = async (enrollment, decisionDate) => {
    const version = await models.ProgramPathwayVersionModel.findOne({
      tenantId: tenant._id,
      entryProgramId: enrollment.programId,
      decisionProgramId: entry._id,
      status: "published",
      validFrom: { $lte: decisionDate },
      $or: [
        { validUntil: { $exists: false } },
        { validUntil: { $gte: decisionDate } },
      ],
    });
    return models.ProgramPathwayModel.find({
      tenantId: tenant._id,
      versionId: version._id,
      fromProgramId: entry._id,
    });
  };
  assert.deepEqual(
    (await eligibleEdges(oldEnrollment, new Date("2027-03-01"))).map((edge) =>
      String(edge.toProgramId),
    ),
    [String(mechanical._id)],
  );
  assert.deepEqual(
    (await eligibleEdges(newEnrollment, new Date("2027-03-01"))).map((edge) =>
      String(edge.toProgramId),
    ),
    [String(mechanical._id)],
  );

  oldFoundation.status = "progressed";
  oldFoundation.effectiveUntil = new Date("2027-06-30");
  await oldFoundation.save();
  const oldMajor = await models.StudentProgramPlacementModel.create({
    tenantId: tenant._id,
    enrollmentId: oldEnrollment._id,
    programId: electrical._id,
    previousPlacementId: oldFoundation._id,
    pathwayId: oldEdge._id,
    decisionAt: new Date("2027-01-30"),
    effectiveFrom: new Date("2027-09-01"),
  });
  assert.equal(String(oldMajor.pathwayId), String(oldEdge._id));
  assert.equal(oldMajor.decisionAt.toISOString(), "2027-01-30T00:00:00.000Z");
  assert.equal(
    String(
      (await models.StudentProgramEnrollmentModel.findById(oldEnrollment._id))
        .pathwayVersionId,
    ),
    String(firstVersion._id),
  );
  assert.equal(String(newEdge.versionId), String(secondVersion._id));
  const oldSpecializationVersion =
    await models.ProgramPathwayVersionModel.create({
      tenantId: tenant._id,
      entryProgramId: entry._id,
      decisionProgramId: electrical._id,
      version: 1,
      status: "retired",
      validFrom: new Date("2027-09-01"),
      validUntil: new Date("2028-06-30"),
    });
  await models.ProgramPathwayModel.create({
    tenantId: tenant._id,
    versionId: oldSpecializationVersion._id,
    fromProgramId: electrical._id,
    toProgramId: power._id,
  });
  const oldControlEdge = await models.ProgramPathwayModel.create({
    tenantId: tenant._id,
    versionId: oldSpecializationVersion._id,
    fromProgramId: electrical._id,
    toProgramId: control._id,
  });
  const currentSpecializationVersion =
    await models.ProgramPathwayVersionModel.create({
      tenantId: tenant._id,
      entryProgramId: entry._id,
      decisionProgramId: electrical._id,
      version: 2,
      supersedesVersionId: oldSpecializationVersion._id,
      status: "published",
      validFrom: new Date("2028-07-01"),
    });
  await models.ProgramPathwayModel.create({
    tenantId: tenant._id,
    versionId: currentSpecializationVersion._id,
    fromProgramId: electrical._id,
    toProgramId: power._id,
  });
  await models.ProgramPathwayModel.create({
    tenantId: tenant._id,
    versionId: currentSpecializationVersion._id,
    fromProgramId: electrical._id,
    toProgramId: electronics._id,
  });
  const undecidedVersion = await models.ProgramPathwayVersionModel.findOne({
    tenantId: tenant._id,
    entryProgramId: oldEnrollment.programId,
    decisionProgramId: oldMajor.programId,
    status: "published",
    validFrom: { $lte: new Date("2028-10-01") },
  });
  assert.equal(
    String(undecidedVersion._id),
    String(currentSpecializationVersion._id),
  );
  const specializationOptions = await models.ProgramPathwayModel.find({
    tenantId: tenant._id,
    versionId: undecidedVersion._id,
    fromProgramId: oldMajor.programId,
  });
  assert.deepEqual(
    specializationOptions.map((edge) => String(edge.toProgramId)).sort(),
    [String(power._id), String(electronics._id)].sort(),
  );
  assert.ok(
    await models.ProgramPathwayModel.exists({ _id: oldControlEdge._id }),
  );
  await assert.rejects(
    models.ProgramPathwayVersionModel.create({
      tenantId: tenant._id,
      entryProgramId: entry._id,
      decisionProgramId: entry._id,
      version: 2,
    }),
    { code: 11000 },
  );
});

test("department workflows approve normal and single-student choice windows", async () => {
  const adminId = newId();
  const tenant = await models.OrganizationModel.create({
    name: { en: "Choice University", am: "የምርጫ ዩኒቨርሲቲ" },
    createdBy: adminId,
  });
  const department = await models.OrganizationUnitModel.create({
    tenantId: tenant._id,
    name: { en: "Electrical Department", am: "የኤሌክትሪክ ክፍል" },
    createdBy: adminId,
  });
  const presidentOffice = await models.OrganizationUnitModel.create({
    tenantId: tenant._id,
    name: { en: "President Office", am: "የፕሬዚዳንት ቢሮ" },
    createdBy: adminId,
  });
  const normalDefinition = await models.WorkflowDefinitionModel.create({
    tenantId: tenant._id,
    code: "electrical-choice-window",
    version: 1,
    name: { en: "Electrical choice window", am: "የኤሌክትሪክ ምርጫ ጊዜ" },
    organizationUnitId: department._id,
    status: "published",
    steps: [
      {
        orgunitId: department._id,
        role: { en: "Department head" },
        step: 1,
      },
      {
        orgunitId: presidentOffice._id,
        role: { en: "President" },
        step: 2,
        documentRequirement: "mandatory_on_approval",
      },
    ],
  });
  const lateDefinition = await models.WorkflowDefinitionModel.create({
    tenantId: tenant._id,
    code: "electrical-late-single-student",
    version: 1,
    name: { en: "Late student exception", am: "የዘገየ ተማሪ ልዩ ሁኔታ" },
    organizationUnitId: department._id,
    status: "published",
    steps: [
      {
        orgunitId: department._id,
        step: 1,
        documentRequirement: "mandatory_always",
      },
      { orgunitId: presidentOffice._id, step: 2 },
    ],
  });
  const choiceDefinition = await models.WorkflowDefinitionModel.create({
    tenantId: tenant._id,
    code: "electrical-ranked-choice-approval",
    version: 1,
    name: { en: "Ranked choice approval", am: "የቅደም ተከተል ምርጫ ማጽደቅ" },
    organizationUnitId: department._id,
    status: "published",
    steps: [{ orgunitId: department._id, step: 1 }],
  });
  assert.equal(normalDefinition.steps[0].documentRequirement, "not_required");

  const normalWindowId = newId();
  const normalInstance = await models.WorkflowInstanceModel.create({
    tenantId: tenant._id,
    definitionId: normalDefinition._id,
    subjectType: "PathwayChoiceWindowModel",
    subjectId: String(normalWindowId),
    organizationUnitId: department._id,
    currentStep: 1,
    status: "pending",
  });
  const firstTask = await models.WorkflowTaskModel.create({
    tenantId: tenant._id,
    instanceId: normalInstance._id,
    step: 1,
    orgunitId: department._id,
    assignedMembershipId: newId(),
    status: "approved",
    decidedBy: adminId,
    decidedAt: new Date("2028-07-01"),
  });
  normalInstance.status = "in_progress";
  normalInstance.currentStep = 2;
  await normalInstance.save();
  const finalTask = await models.WorkflowTaskModel.create({
    tenantId: tenant._id,
    instanceId: normalInstance._id,
    step: 2,
    orgunitId: presidentOffice._id,
    assignedMembershipId: newId(),
    status: "approved",
    decidedBy: newId(),
    decidedAt: new Date("2028-07-02"),
    decisionDocumentPath: "private/workflows/president-approval.pdf",
  });
  normalInstance.status = "approved";
  normalInstance.completedAt = finalTask.decidedAt;
  await normalInstance.save();
  assert.equal(firstTask.status, "approved");
  assert.equal(normalInstance.status, "approved");

  const entryProgramId = newId();
  const electricalProgramId = newId();
  const powerProgramId = newId();
  const electronicsProgramId = newId();
  const cohortId = newId();
  const enrollmentId = newId();
  const placementId = newId();
  const excludedEnrollment = await models.StudentProgramEnrollmentModel.create({
    tenantId: tenant._id,
    studentId: newId(),
    enrollmentNumber: "ENG-EXCLUDED-2026",
    programId: entryProgramId,
    cohortId,
    status: "active",
  });
  const pathwayVersion = await models.ProgramPathwayVersionModel.create({
    tenantId: tenant._id,
    entryProgramId,
    decisionProgramId: electricalProgramId,
    version: 2,
    status: "published",
  });
  const [powerEdge, electronicsEdge] =
    await models.ProgramPathwayModel.insertMany([
      {
        tenantId: tenant._id,
        versionId: pathwayVersion._id,
        fromProgramId: electricalProgramId,
        toProgramId: powerProgramId,
      },
      {
        tenantId: tenant._id,
        versionId: pathwayVersion._id,
        fromProgramId: electricalProgramId,
        toProgramId: electronicsProgramId,
      },
    ]);
  const normalWindow = await models.PathwayChoiceWindowModel.create({
    _id: normalWindowId,
    tenantId: tenant._id,
    code: "ee-2028-cohort",
    name: { en: "Electrical specialization", am: "የኤሌክትሪክ ስፔሻላይዜሽን" },
    organizationUnitId: department._id,
    entryProgramId,
    decisionProgramId: electricalProgramId,
    pathwayVersionId: pathwayVersion._id,
    audience: "cohort",
    cohortIds: [cohortId],
    excludedEnrollments: [
      {
        enrollmentId: excludedEnrollment._id,
        reason: { en: "Approved alternative academic placement" },
      },
    ],
    opensAt: new Date("2028-08-01T00:00:00+03:00"),
    closesAt: new Date("2028-08-20T23:59:59+03:00"),
    options: [
      { pathwayId: powerEdge._id, programId: powerProgramId, displayOrder: 1 },
      {
        pathwayId: electronicsEdge._id,
        programId: electronicsProgramId,
        displayOrder: 2,
      },
    ],
    approvalWorkflowDefinitionId: normalDefinition._id,
    approvalWorkflowInstanceId: normalInstance._id,
    choiceWorkflowDefinitionId: choiceDefinition._id,
    status: "published",
    publishedAt: new Date("2028-07-02"),
  });
  assert.equal(
    String(normalWindow.excludedEnrollments[0].enrollmentId),
    String(excludedEnrollment._id),
  );
  assert.equal(normalWindow.excludedEnrollments[0]._id, undefined);
  assert.equal(normalWindow.excludedEnrollments[0].excludedBy, undefined);
  assert.equal(
    String(normalWindow.approvalWorkflowDefinitionId),
    String(normalInstance.definitionId),
  );
  assert.notEqual(
    String(normalWindow.approvalWorkflowDefinitionId),
    String(normalWindow.choiceWorkflowDefinitionId),
  );
  const choiceInstance = await models.WorkflowInstanceModel.create({
    tenantId: tenant._id,
    definitionId: choiceDefinition._id,
    subjectType: "StudentPathwayChoiceModel",
    subjectId: String(newId()),
    organizationUnitId: department._id,
    status: "pending",
  });
  await models.WorkflowTaskModel.create({
    tenantId: tenant._id,
    instanceId: choiceInstance._id,
    step: 1,
    orgunitId: department._id,
    assignedMembershipId: newId(),
    status: "approved",
    decidedBy: adminId,
    decidedAt: new Date("2028-08-16"),
  });
  choiceInstance.status = "approved";
  choiceInstance.completedAt = new Date("2028-08-16");
  await choiceInstance.save();
  const choice = await models.StudentPathwayChoiceModel.create({
    tenantId: tenant._id,
    windowId: normalWindow._id,
    enrollmentId,
    currentPlacementId: placementId,
    rankedPreferences: [
      { rank: 1, optionId: normalWindow.options[1]._id },
      { rank: 2, optionId: normalWindow.options[0]._id },
    ],
    selectedOptionId: normalWindow.options[1]._id,
    workflowInstanceId: choiceInstance._id,
    status: "approved",
    submittedAt: new Date("2028-08-12"),
    decisionAt: new Date("2028-08-16"),
  });
  assert.deepEqual(
    choice.rankedPreferences.map((preference) => preference.rank),
    [1, 2],
  );
  const resultingPlacement = await models.StudentProgramPlacementModel.create({
    tenantId: tenant._id,
    enrollmentId,
    programId: electronicsProgramId,
    previousPlacementId: placementId,
    pathwayId: electronicsEdge._id,
    studentChoiceId: choice._id,
    decisionAt: choice.decisionAt,
    effectiveFrom: new Date("2028-09-01"),
    status: "active",
  });
  assert.equal(String(resultingPlacement.studentChoiceId), String(choice._id));
  await assert.rejects(
    models.StudentPathwayChoiceModel.create({
      tenantId: tenant._id,
      windowId: normalWindow._id,
      enrollmentId,
    }),
    { code: 11000 },
  );

  const lateWindowId = newId();
  const lateInstance = await models.WorkflowInstanceModel.create({
    tenantId: tenant._id,
    definitionId: lateDefinition._id,
    subjectType: "PathwayChoiceWindowModel",
    subjectId: String(lateWindowId),
    organizationUnitId: department._id,
    status: "pending",
  });
  for (const [index, orgunitId] of [
    department._id,
    presidentOffice._id,
  ].entries()) {
    await models.WorkflowTaskModel.create({
      tenantId: tenant._id,
      instanceId: lateInstance._id,
      step: index + 1,
      orgunitId,
      assignedMembershipId: newId(),
      status: "approved",
      decidedBy: adminId,
      decidedAt: new Date("2028-08-25"),
      decisionDocumentPath: "private/workflows/late-student-evidence.pdf",
    });
    lateInstance.status = index === 0 ? "in_progress" : "approved";
    lateInstance.currentStep = index === 0 ? 2 : undefined;
    await lateInstance.save();
  }
  const lateWindow = await models.PathwayChoiceWindowModel.create({
    _id: lateWindowId,
    tenantId: tenant._id,
    code: "ee-2028-late-one-student",
    name: { en: "Late Electrical selection", am: "የዘገየ የኤሌክትሪክ ምርጫ" },
    entryProgramId,
    decisionProgramId: electricalProgramId,
    pathwayVersionId: pathwayVersion._id,
    audience: "single_student",
    targetEnrollmentId: enrollmentId,
    opensAt: new Date("2028-09-01T00:00:00+03:00"),
    closesAt: new Date("2028-09-03T23:59:59+03:00"),
    options: [
      { pathwayId: powerEdge._id, programId: powerProgramId, displayOrder: 1 },
    ],
    approvalWorkflowDefinitionId: lateDefinition._id,
    approvalWorkflowInstanceId: lateInstance._id,
    choiceWorkflowDefinitionId: choiceDefinition._id,
    status: "published",
  });
  assert.equal(String(lateWindow.targetEnrollmentId), String(enrollmentId));
  assert.equal(lateWindow.audience, "single_student");
  assert.equal(lateWindow.excludedEnrollments.length, 0);
  assert.equal(
    String(lateWindow.approvalWorkflowDefinitionId),
    String(lateInstance.definitionId),
  );
  const rejectedWindow = await models.PathwayChoiceWindowModel.create({
    tenantId: tenant._id,
    code: "ee-2028-rejected-window",
    name: { en: "Rejected window", am: "ውድቅ የተደረገ ጊዜ" },
    status: "rejected",
  });
  assert.equal(rejectedWindow.timeZone, undefined);
  assert.equal(rejectedWindow.status, "rejected");
});

test("bulk-import provenance and direct media paths persist", async () => {
  const tenantId = newId();
  const batch = await models.ImportBatchModel.create({
    tenantId,
    fileAssetId: "private/imports/students-2026.xlsx",
    errorReportAssetId: "private/imports/errors/students-2026.xlsx",
    idempotencyKey: "students-2026-09",
  });
  const studentId = newId();
  const identifierId = newId();
  const groupId = newId();
  const enrollmentId = newId();
  const placementId = newId();
  const appointmentId = newId();
  const row = await models.ImportRowModel.create({
    tenantId,
    batchId: batch._id,
    rowNumber: 2,
    status: "succeeded",
    result: {
      studentId,
      studentIdentifierId: identifierId,
      enrollmentGroupId: groupId,
      programEnrollmentId: enrollmentId,
      programPlacementId: placementId,
      appointmentId,
    },
  });
  assert.equal(batch.fileAssetId, "private/imports/students-2026.xlsx");
  assert.equal(
    batch.errorReportAssetId,
    "private/imports/errors/students-2026.xlsx",
  );
  assert.equal(String(row.result.studentIdentifierId), String(identifierId));
  assert.equal(String(row.result.enrollmentGroupId), String(groupId));
  assert.equal(String(row.result.programEnrollmentId), String(enrollmentId));
  assert.equal(String(row.result.programPlacementId), String(placementId));
  assert.equal(String(row.result.appointmentId), String(appointmentId));
  assert.equal(row.result.staffProfileId, undefined);
});

test("guided import catalog suggests and validates friendly mappings", async () => {
  const tenantId = newId();
  const otherTenantId = newId();
  const target = await models.ImportTargetModel.create({
    tenantId,
    code: "students",
    version: 1,
    name: { en: "Import students", am: "ተማሪዎችን አስገባ" },
    description: { en: "Create or update student identities" },
    status: "published",
    fields: [
      {
        key: "person_email",
        label: { en: "Email", am: "ኢሜይል" },
        headerAliases: ["Email Address", "Student Email"],
        dataType: "text",
        requiredOnCreate: true,
      },
      {
        key: "student_external_id",
        label: { en: "Student source ID", am: "የተማሪ መለያ" },
        headerAliases: ["StudentProfileExternalId"],
        dataType: "text",
      },
    ],
  });
  const mappings = [
    { column: "Email Address", fieldKey: "person_email", required: true },
    {
      column: "StudentProfileExternalId",
      fieldKey: "student_external_id",
      required: false,
    },
  ];
  const template = await models.ImportTemplateModel.create({
    tenantId,
    code: "student_intake",
    version: 1,
    targetId: target._id,
    mappings,
    status: "published",
  });

  assert.equal((await importCatalog.listPublishedTargets(tenantId)).length, 1);
  assert.equal(
    (await importCatalog.listPublishedTargets(otherTenantId)).length,
    0,
  );
  assert.throws(() => importCatalog.listPublishedTargets(), /tenantId/);
  const configuration = await importCatalog.getPublishedTemplateCatalog({
    tenantId,
    templateId: template._id,
  });
  assert.equal(String(configuration.target._id), String(target._id));
  assert.equal(
    await importCatalog.getPublishedTemplateCatalog({
      tenantId: otherTenantId,
      templateId: template._id,
    }),
    null,
  );

  assert.deepEqual(
    importCatalog
      .suggestMappings([" Email Address ", "Unknown"], target)
      .map(({ fieldKey, matchType }) => ({ fieldKey, matchType })),
    [
      { fieldKey: "person_email", matchType: "suggested" },
      { fieldKey: null, matchType: "unmatched" },
    ],
  );
  assert.deepEqual(importCatalog.validateMappings(mappings, target).errors, []);
  assert.ok(
    importCatalog
      .validateMappings([{ column: "Email", fieldKey: "person_email" }], target)
      .errors.some(({ code }) => code === "required_mapping_not_required"),
  );
  assert.ok(
    importCatalog
      .validateMappings(
        [{ column: "Private", fieldKey: "user_password_hash" }],
        target,
      )
      .errors.some(({ code }) => code === "unknown_field"),
  );
  assert.ok(
    importCatalog
      .validateMappings(
        [{ column: "Other", fieldKey: "student_external_id" }],
        target,
      )
      .errors.some(({ code }) => code === "required_field_unmapped"),
  );

  const revisedTarget = await models.ImportTargetModel.create({
    tenantId,
    code: "students",
    version: 2,
    name: { en: "Import students", am: "ተማሪዎችን አስገባ" },
    status: "draft",
  });
  assert.notEqual(String(template.targetId), String(revisedTarget._id));
  await assert.rejects(
    models.ImportTargetModel.create({
      tenantId,
      code: "students",
      version: 2,
      name: { en: "Duplicate", am: "ቅጂ" },
    }),
    { code: 11000 },
  );
});

test("import executor records single and multi-model writes", async () => {
  const tenantId = newId();
  const actorId = newId();
  const studentTarget = await models.ImportTargetModel.create({
    tenantId,
    code: "students",
    version: 1,
    name: { en: "Student import", am: "የተማሪ ማስገቢያ" },
    status: "published",
    fields: [
      {
        key: "person_email",
        label: { en: "Email", am: "ኢሜይል" },
        requiredOnCreate: true,
      },
      {
        key: "person_phone",
        label: { en: "Phone", am: "ስልክ" },
        requiredOnCreate: true,
      },
      {
        key: "person_gender",
        label: { en: "Gender", am: "ጾታ" },
        requiredOnCreate: true,
      },
      {
        key: "person_name_en",
        label: { en: "Name", am: "ስም" },
        requiredOnCreate: true,
      },
      {
        key: "student_external_id",
        label: { en: "Student source ID", am: "መለያ" },
        requiredOnCreate: true,
      },
    ],
  });
  const studentMappings = studentTarget.fields.map((field) => ({
    column: field.key,
    fieldKey: field.key,
    required: true,
  }));
  const studentTemplate = await models.ImportTemplateModel.create({
    tenantId,
    code: "student-import",
    version: 1,
    targetId: studentTarget._id,
    mappings: studentMappings,
    status: "published",
  });
  const studentBatch = await models.ImportBatchModel.create({
    tenantId,
    templateId: studentTemplate._id,
    idempotencyKey: "student-executor-1",
    mode: "create",
    importedBy: actorId,
  });
  const studentRun = await executeImportBatch({
    batchId: studentBatch._id,
    tenantId,
    actorId,
    rows: [
      {
        rowNumber: 2,
        values: {
          person_email: "executor-student@example.edu",
          person_phone: "+251911000010",
          person_gender: "female",
          person_name_en: "Executor Student",
          student_external_id: "SIS-EXEC-1",
        },
      },
    ],
  });
  assert.equal(studentRun.batch.status, "completed");
  assert.deepEqual(
    studentRun.rows[0].result.records.map(({ model, operation }) => ({
      model,
      operation,
    })),
    [
      { model: "PersonModel", operation: "created" },
      { model: "StudentModel", operation: "created" },
    ],
  );
  assert.ok(studentRun.rows[0].result.personId);
  assert.ok(studentRun.rows[0].result.studentId);

  const staffTarget = await models.ImportTargetModel.create({
    tenantId,
    code: "staff",
    version: 1,
    name: { en: "Staff import", am: "የሰራተኛ ማስገቢያ" },
    status: "published",
    fields: [
      {
        key: "person_email",
        label: { en: "Email", am: "ኢሜይል" },
        requiredOnCreate: true,
      },
      {
        key: "person_phone",
        label: { en: "Phone", am: "ስልክ" },
        requiredOnCreate: true,
      },
      {
        key: "person_gender",
        label: { en: "Gender", am: "ጾታ" },
        requiredOnCreate: true,
      },
      {
        key: "person_name_en",
        label: { en: "Name", am: "ስም" },
        requiredOnCreate: true,
      },
      {
        key: "position_name_en",
        label: { en: "Position", am: "የስራ መደብ" },
        requiredOnCreate: true,
      },
      {
        key: "official_title_en",
        label: { en: "Official title", am: "የስራ ርዕስ" },
        requiredOnCreate: true,
      },
      {
        key: "appointment_external_id",
        label: { en: "Appointment ID", am: "የሹመት መለያ" },
        requiredOnCreate: true,
      },
    ],
  });
  const staffTemplate = await models.ImportTemplateModel.create({
    tenantId,
    code: "staff-import",
    version: 1,
    targetId: staffTarget._id,
    mappings: staffTarget.fields.map((field) => ({
      column: field.key,
      fieldKey: field.key,
      required: true,
    })),
    status: "published",
  });
  const staffBatch = await models.ImportBatchModel.create({
    tenantId,
    templateId: staffTemplate._id,
    idempotencyKey: "staff-executor-1",
    mode: "create",
    importedBy: actorId,
  });
  const staffRun = await executeImportBatch({
    batchId: staffBatch._id,
    tenantId,
    actorId,
    rows: [
      {
        rowNumber: 2,
        values: {
          person_email: "executor-staff@example.edu",
          person_phone: "+251911000011",
          person_gender: "male",
          person_name_en: "Executor Staff",
          position_name_en: "Lecturer",
          official_title_en: "Lecturer",
          appointment_external_id: "APPT-EXEC-1",
          course_eligible: "yes",
        },
      },
    ],
  });
  assert.equal(staffRun.batch.status, "completed");
  assert.deepEqual(
    staffRun.rows[0].result.records.map(({ model, operation }) => ({
      model,
      operation,
    })),
    [
      { model: "PersonModel", operation: "created" },
      { model: "UserPositionModel", operation: "created" },
    ],
  );
  assert.ok(staffRun.rows[0].result.appointmentId);
});

test("an open-ended delegation remains active until revoked", async () => {
  const tenantId = newId();
  const delegator = newId();
  const delegatee = newId();
  const startDate = new Date("2026-09-01T00:00:00.000Z");
  const delegation = await models.DelegationModel.create({
    tenantId,
    fromPosition: newId(),
    organizationUnitId: newId(),
    delegator,
    delegatee,
    permissionIds: [newId()],
    startDate,
    status: "active",
    activatedBy: delegator,
    activatedAt: startDate,
    createdBy: delegator,
  });
  assert.equal(delegation.endDate, undefined);

  const activeFilter = {
    tenantId,
    delegatee,
    status: "active",
    startDate: { $lte: new Date("2026-09-30T00:00:00.000Z") },
    $or: [
      { endDate: { $exists: false } },
      { endDate: { $gte: new Date("2026-09-30T00:00:00.000Z") } },
    ],
  };
  assert.equal(
    String((await models.DelegationModel.findOne(activeFilter))._id),
    String(delegation._id),
  );

  delegation.status = "revoked";
  delegation.revokedBy = delegator;
  delegation.revokedAt = new Date("2026-10-01T00:00:00.000Z");
  delegation.revokeExplanation = "Assignment ended";
  await delegation.save();
  assert.equal(await models.DelegationModel.findOne(activeFilter), null);
});
