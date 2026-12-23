const { test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const models = require("../models");

const newId = () => new mongoose.Types.ObjectId();
const name = { en: "Example", am: "ምሳሌ" };
const batchModels = [
  models.AcademicYearModel,
  models.AcademicTermModel,
  models.CourseModel,
  models.CourseVersionModel,
  models.CurriculumVersionModel,
];

test("batch 1 schemas are registered with project conventions", () => {
  assert.equal(Object.keys(models).length, 101);
  for (const model of batchModels) {
    assert.equal(model.schema.options.timestamps, true);
    assert.equal(model.schema.options.optimisticConcurrency, true);
    assert.equal(
      model.schema.path("tenantId").options.ref,
      "OrganizationModel",
    );
    assert.equal(model.schema.path("createdBy").options.ref, "UserModel");
    assert.equal(model.schema.path("updatedBy"), undefined);
    const inspect = (schema) =>
      schema.eachPath((_fieldName, field) => {
        if (field.schema) inspect(field.schema);
        const ref = field.options.ref || field.caster?.options?.ref;
        if (ref) assert.ok(models[ref], ref);
      });
    inspect(model.schema);
  }
});

test("calendar schemas omit status and term sequence", () => {
  assert.equal(models.AcademicYearModel.schema.path("status"), undefined);
  assert.equal(models.AcademicTermModel.schema.path("status"), undefined);
  assert.equal(models.AcademicTermModel.schema.path("sequence"), undefined);
  const year = new models.AcademicYearModel({
    calendarCode: " REGULAR_MAIN ",
    code: " 2026_2027 ",
    name,
  });
  assert.equal(year.calendarCode, "regular_main");
  assert.equal(year.code, "2026_2027");
  assert.deepEqual(year.studyModeIds, []);
  assert.deepEqual(year.academicLevelIds, []);
});

test("calendar events have IDs and yes/no date-range configuration without keys", () => {
  const schema = models.AcademicTermModel.schema.path("events").schema;
  assert.equal(schema.path("key"), undefined);
  assert.ok(schema.path("_id"));
  assert.deepEqual(schema.path("hasDateRange").enumValues, ["yes", "no"]);
  const term = new models.AcademicTermModel({
    tenantId: newId(),
    academicYearId: newId(),
    code: "ay2026-2027-t1",
    name,
    events: [
      { name, date: "2026-09-21" },
      {
        name,
        hasDateRange: "yes",
        startDate: "2027-01-18",
        endDate: "2027-01-24",
      },
    ],
  });
  assert.equal(term.validateSync(), undefined);
  assert.equal(term.events[0].hasDateRange, "no");
  assert.equal(term.events[0].startDate, undefined);
  assert.equal(term.events[1].date, undefined);
  assert.notEqual(String(term.events[0]._id), String(term.events[1]._id));
  assert.ok(term.events[1].endDate instanceof Date);
});

test("courses and course versions are active immediately without draft states", () => {
  for (const model of [models.CourseModel, models.CourseVersionModel]) {
    const document = new model({ name });
    assert.equal(document.status, "active");
    assert.deepEqual(model.schema.path("status").enumValues, [
      "active",
      "retired",
    ]);
    document.status = "draft";
    assert.ok(document.validateSync().errors.status);
  }
  assert.equal(
    models.CourseModel.schema.path("currentVersionId").options.ref,
    "CourseVersionModel",
  );
  assert.equal(
    models.CourseVersionModel.schema.path("syllabusPath").instance,
    "String",
  );
});

test("curriculum has keyless periods and requirements with local credits only", () => {
  const schema = models.CurriculumVersionModel.schema;
  for (const field of ["creditBasis", "ectsCredits"]) {
    assert.equal(schema.path(field), undefined);
    assert.equal(models.CourseVersionModel.schema.path(field), undefined);
  }
  assert.equal(models.CourseVersionModel.schema.path("creditHours"), undefined);
  for (const array of ["studyPeriods", "requirements"]) {
    assert.equal(schema.path(array).schema.path("key"), undefined);
    assert.equal(schema.path(array).schema.path("studyPeriodKey"), undefined);
    assert.ok(schema.path(array).schema.path("_id"));
  }
  assert.ok(schema.path("studyPeriods").schema.path("sequence"));
  assert.equal(
    schema.path("requirements").schema.path("credits").instance,
    "Number",
  );
  const curriculum = new models.CurriculumVersionModel({ name });
  assert.equal(curriculum.status, "draft");
  assert.equal(
    schema
      .path("completionRequirements")
      .schema.path("requireAllMandatoryCourses"),
    undefined,
  );
  assert.equal(
    schema.path("completionRequirements").schema.path("requireElectiveGroups"),
    undefined,
  );
});

test("one content version supports separate receiving-program credit values", () => {
  const courseVersionId = newId();
  const mechanical = new models.CurriculumVersionModel({
    name,
    programId: newId(),
    requirements: [{ courseVersionId, credits: 6 }],
  });
  const electrical = new models.CurriculumVersionModel({
    name,
    programId: newId(),
    requirements: [{ courseVersionId, credits: 4 }],
  });
  assert.equal(mechanical.validateSync(), undefined);
  assert.equal(electrical.validateSync(), undefined);
  assert.equal(
    String(mechanical.requirements[0].courseVersionId),
    String(electrical.requirements[0].courseVersionId),
  );
  assert.equal(mechanical.requirements[0].credits, 6);
  assert.equal(electrical.requirements[0].credits, 4);
});

test("every course is mandatory and classified by academic purpose", () => {
  const curriculum = new models.CurriculumVersionModel({
    name,
    requirements: [
      {
        courseVersionId: newId(),
        credits: 6,
        courseCategory: "major_compulsory",
        corequisiteCourseIds: [newId()],
      },
      {
        courseVersionId: newId(),
        credits: 3,
        courseCategory: "supporting_common",
      },
    ],
  });
  assert.equal(curriculum.validateSync(), undefined);
  const requirementSchema =
    models.CurriculumVersionModel.schema.path("requirements").schema;
  assert.deepEqual(requirementSchema.path("courseCategory").enumValues, [
    "major_compulsory",
    "supporting_common",
  ]);
  assert.equal(
    requirementSchema.path("courseCategory").defaultValue,
    undefined,
  );
  assert.equal(requirementSchema.path("requirementType"), undefined);
  assert.equal(requirementSchema.path("electiveGroupId"), undefined);
  assert.equal(requirementSchema.path("electiveGroupKey"), undefined);
  assert.equal(
    models.CurriculumVersionModel.schema.path("electiveGroups"),
    undefined,
  );
  assert.equal(curriculum.requirements[0].corequisiteCourseIds.length, 1);
  curriculum.requirements[0].courseCategory = "elective";
  assert.ok(curriculum.validateSync().errors["requirements.0.courseCategory"]);
});

test("prerequisites are a flat all-required course list without anyOf", () => {
  const mathematicsId = newId();
  const physicsId = newId();
  const mathematicsVersionId = newId();
  const curriculum = new models.CurriculumVersionModel({
    name,
    requirements: [
      {
        courseVersionId: newId(),
        credits: 6,
        courseCategory: "major_compulsory",
        prerequisites: [
          {
            courseId: mathematicsId,
            acceptedCourseVersionIds: [mathematicsVersionId],
          },
          { courseId: physicsId },
        ],
      },
    ],
  });
  assert.equal(curriculum.validateSync(), undefined);
  const schema =
    models.CurriculumVersionModel.schema.path("requirements").schema;
  assert.equal(schema.path("prerequisiteGroups"), undefined);
  const prerequisiteSchema = schema.path("prerequisites").schema;
  assert.equal(prerequisiteSchema.path("anyOf"), undefined);
  assert.equal(prerequisiteSchema.path("courseId").options.ref, "CourseModel");
  const prerequisites = curriculum.requirements[0].prerequisites;
  assert.equal(prerequisites.length, 2);
  assert.equal(String(prerequisites[0].courseId), String(mathematicsId));
  assert.equal(String(prerequisites[1].courseId), String(physicsId));
  assert.equal(
    String(prerequisites[0].acceptedCourseVersionIds[0]),
    String(mathematicsVersionId),
  );
  assert.deepEqual(prerequisites[1].acceptedCourseVersionIds, []);
  assert.deepEqual(
    new models.CurriculumVersionModel({ name, requirements: [{}] })
      .requirements[0].prerequisites,
    [],
  );
});

test("contact hours and learning outcomes retain the user's keyless subdocument IDs", () => {
  const version = new models.CourseVersionModel({
    name,
    contactHours: [{ name, totalHours: 60 }],
    learningOutcomes: [{ description: name }],
  });
  for (const array of ["contactHours", "learningOutcomes"]) {
    assert.equal(
      models.CourseVersionModel.schema.path(array).schema.path("key"),
      undefined,
    );
    assert.ok(version[array][0]._id);
  }
});

test("batch 1 index definitions reflect optional slots and version families", () => {
  const regularIndex = models.AcademicTermModel.schema
    .indexes()
    .find(([keys]) => keys.regularTermNumber === 1);
  assert.equal(regularIndex[1].unique, true);
  assert.deepEqual(regularIndex[1].partialFilterExpression, {
    isRegular: "yes",
    regularTermNumber: { $type: "number" },
  });
  const versionIndexes = models.CurriculumVersionModel.schema
    .indexes()
    .filter(([keys, options]) => keys.version === 1 && options.unique);
  assert.equal(versionIndexes.length, 1);
  assert.equal(versionIndexes[0][0].seriesCode, 1);
  for (const model of batchModels) {
    const sourceIndex = model.schema
      .indexes()
      .find(([keys]) => keys.sourceSystem === 1 && keys.externalId === 1);
    assert.equal(sourceIndex[1].unique, true);
    assert.deepEqual(sourceIndex[1].partialFilterExpression, {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    });
  }
});

test("business bounds and cross-record rules remain controller responsibilities", () => {
  for (const [schema, field] of [
    [models.AcademicYearModel.schema, "regularTermCount"],
    [models.AcademicTermModel.schema, "regularTermNumber"],
    [
      models.CurriculumVersionModel.schema.path("requirements").schema,
      "credits",
    ],
  ]) {
    assert.equal(schema.path(field).options.required, undefined);
    assert.equal(schema.path(field).options.min, undefined);
    assert.equal(schema.path(field).options.validate, undefined);
  }
});
