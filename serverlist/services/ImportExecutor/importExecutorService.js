const mongoose = require("mongoose");
const models = require("../../models");
const {
  getPublishedTemplateCatalog,
  validateMappings,
} = require("../ImportCatalog/importCatalogService");

const modelName = (model) => model.modelName;

const value = (row, key) => {
  const item = row[key];
  return item === undefined || item === null ? "" : String(item).trim();
};

const required = (row, key, errors, label = key) => {
  const result = value(row, key);
  if (!result) errors.push({ field: key, code: "required", message: `${label} is required` });
  return result;
};

const tenantPerson = async ({ tenantId, row }) => {
  const email = value(row, "person_email").toLowerCase();
  if (!email) return null;
  return models.PersonModel.findOne({ tenantIds: tenantId, email });
};

const addRecord = (records, model, record, operation) => {
  records.push({ model: modelName(model), recordId: record._id, operation });
};

const personData = ({ tenantId, row, actorId }) => ({
  tenantIds: [tenantId],
  name: { en: required(row, "person_name_en", [], "English name") || "Imported person", am: value(row, "person_name_am") || undefined },
  phoneNumbers: required(row, "person_phone", [], "Phone"),
  email: required(row, "person_email", [], "Email").toLowerCase(),
  gender: value(row, "person_gender") || "female",
  profilePictureAssetId: value(row, "person_profile_picture_path") || undefined,
  createdBy: actorId,
});

const executeStudents = async ({ tenantId, row, batchId, actorId, records }) => {
  const errors = [];
  const email = required(row, "person_email", errors, "Email").toLowerCase();
  const phone = required(row, "person_phone", errors, "Phone");
  const gender = required(row, "person_gender", errors, "Gender");
  const nameEn = required(row, "person_name_en", errors, "English name");
  const studentExternalId = required(row, "student_external_id", errors, "Student source ID");
  if (errors.length) return { errors };

  let student = await models.StudentModel.findOne({ tenantId, externalId: studentExternalId });
  let person;
  if (student) {
    person = await models.PersonModel.findById(student.personId);
    addRecord(records, models.StudentModel, student, "matched");
    if (person) addRecord(records, models.PersonModel, person, "matched");
  } else {
    person = await tenantPerson({ tenantId, row });
    if (person) {
      addRecord(records, models.PersonModel, person, "matched");
    } else {
      person = await models.PersonModel.create({
        tenantIds: [tenantId],
        name: { en: nameEn, am: value(row, "person_name_am") || nameEn },
        phoneNumbers: phone,
        email,
        gender,
        profilePictureAssetId: value(row, "person_profile_picture_path") || undefined,
        createdBy: actorId,
      });
      addRecord(records, models.PersonModel, person, "created");
    }
    student = await models.StudentModel.create({
      tenantId,
      personId: person._id,
      externalId: studentExternalId,
      sourceSystem: value(row, "source_system") || undefined,
      importBatchId: batchId,
      createdBy: actorId,
    });
    addRecord(records, models.StudentModel, student, "created");
  }

  return { result: { personId: person?._id, studentId: student._id } };
};

const executeStudentIdentifiers = async ({ tenantId, row, batchId, actorId, records }) => {
  const errors = [];
  const externalId = required(row, "student_external_id", errors, "Student source ID");
  const studentNumber = required(row, "student_number", errors, "Student number");
  if (errors.length) return { errors };
  const student = await models.StudentModel.findOne({ tenantId, externalId });
  if (!student) return { errors: [{ field: "student_external_id", code: "not_found", message: "Student was not found" }] };
  const identifierExternalId = value(row, "identifier_external_id");
  let identifier = identifierExternalId
    ? await models.StudentIdentifierModel.findOne({
        tenantId,
        externalId: identifierExternalId,
      })
    : null;
  if (identifier) {
    identifier.studentNumber = studentNumber;
    identifier.studentId = student._id;
    identifier.numberPolicy = value(row, "number_policy") || identifier.numberPolicy;
    identifier.importBatchId = batchId;
    await identifier.save();
    addRecord(records, models.StudentIdentifierModel, identifier, "updated");
  } else {
    identifier = await models.StudentIdentifierModel.create({
      tenantId,
      studentId: student._id,
      studentNumber,
      numberPolicy: value(row, "number_policy") || undefined,
      sourceSystem: value(row, "source_system") || undefined,
      externalId: value(row, "identifier_external_id") || undefined,
      importBatchId: batchId,
      createdBy: actorId,
    });
    addRecord(records, models.StudentIdentifierModel, identifier, "created");
  }
  return { result: { studentIdentifierId: identifier._id, studentId: student._id } };
};

const executeStaff = async ({ tenantId, row, batchId, actorId, records }) => {
  const errors = [];
  const email = required(row, "person_email", errors, "Email").toLowerCase();
  const phone = required(row, "person_phone", errors, "Phone");
  const gender = required(row, "person_gender", errors, "Gender");
  const nameEn = required(row, "person_name_en", errors, "English name");
  const positionNameEn = required(row, "position_name_en", errors, "Position name");
  const titleEn = required(row, "official_title_en", errors, "Official title");
  const positionExternalId = required(row, "appointment_external_id", errors, "Appointment external ID");
  if (errors.length) return { errors };

  let person = await tenantPerson({ tenantId, row });
  if (person) addRecord(records, models.PersonModel, person, "matched");
  else {
    person = await models.PersonModel.create({
      tenantIds: [tenantId],
      name: { en: nameEn, am: value(row, "person_name_am") || nameEn },
      phoneNumbers: phone,
      email,
      gender,
      profilePictureAssetId: value(row, "person_profile_picture_path") || undefined,
      createdBy: actorId,
    });
    addRecord(records, models.PersonModel, person, "created");
  }

  let appointment = await models.UserPositionModel.findOne({ tenantId, externalId: positionExternalId });
  const appointmentData = {
    tenantId,
    personId: person._id,
    name: { en: positionNameEn, am: value(row, "position_name_am") || positionNameEn },
    officialTitle: { en: titleEn, am: value(row, "official_title_am") || titleEn },
    startDate: value(row, "start_date") ? new Date(value(row, "start_date")) : undefined,
    endDate: value(row, "end_date") ? new Date(value(row, "end_date")) : undefined,
    status: value(row, "status") || "active",
    courseEligible: value(row, "course_eligible") || "no",
    advisingEligible: value(row, "advising_eligible") || "no",
    sourceSystem: value(row, "source_system") || undefined,
    externalPersonId: value(row, "external_person_id") || undefined,
    externalId: positionExternalId,
    importBatchId: batchId,
    assignedBy: actorId,
  };
  if (appointment) {
    Object.assign(appointment, appointmentData);
    await appointment.save();
    addRecord(records, models.UserPositionModel, appointment, "updated");
  } else {
    appointment = await models.UserPositionModel.create(appointmentData);
    addRecord(records, models.UserPositionModel, appointment, "created");
  }
  return { result: { personId: person._id, appointmentId: appointment._id } };
};

const handlers = {
  students: executeStudents,
  student_identifiers: executeStudentIdentifiers,
  staff: executeStaff,
  appointments: executeStaff,
};

const normalize = (source, mappings) =>
  mappings.reduce((result, mapping) => {
    result[mapping.fieldKey] = source[mapping.column];
    return result;
  }, {});

const executeImportBatch = async ({ batchId, tenantId, rows, actorId }) => {
  if (!mongoose.isValidObjectId(batchId) || !tenantId) throw new Error("batchId and trusted tenantId are required");
  const batch = await models.ImportBatchModel.findOne({ _id: batchId, tenantId });
  if (!batch) throw new Error("Import batch was not found in this tenant");
  const catalog = await getPublishedTemplateCatalog({ tenantId, templateId: batch.templateId });
  if (!catalog) throw new Error("Published import template/target was not found");
  const mappingCheck = validateMappings(catalog.template.mappings, catalog.target, batch.mode);
  if (!mappingCheck.valid) throw new Error(`Invalid import mapping: ${mappingCheck.errors.map((e) => e.code).join(", ")}`);
  const handler = handlers[catalog.target.code];
  if (!handler) throw new Error(`No registered import executor for target code ${catalog.target.code}`);
  if (!Array.isArray(rows)) throw new Error("Confirmed mapped rows are required");

  batch.status = "running";
  batch.totalRows = rows.length;
  batch.successfulRows = 0;
  batch.failedRows = 0;
  batch.skippedRows = 0;
  batch.startedAt = new Date();
  await batch.save();

  const resultRows = [];
  for (const input of rows) {
    const rowNumber = Number(input.rowNumber);
    const importRow = await models.ImportRowModel.create({
      tenantId,
      batchId: batch._id,
      rowNumber,
      normalizedData: normalize(input.values ?? input, catalog.template.mappings),
      action: "create",
      status: "processing",
      attempts: 1,
      createdBy: actorId,
    });
    const records = [];
    try {
      const execution = await handler({
        tenantId,
        row: importRow.normalizedData,
        batchId: batch._id,
        actorId,
        records,
      });
      if (execution.errors?.length) {
        importRow.status = "invalid";
        importRow.action = "review";
        importRow.validationErrors = execution.errors;
        batch.failedRows += 1;
      } else {
        importRow.status = "succeeded";
        importRow.result = { ...execution.result, records };
        importRow.processedAt = new Date();
        batch.successfulRows += 1;
      }
    } catch (error) {
      for (const record of records
        .filter(({ operation }) => operation === "created")
        .reverse()) {
        const createdModel = models[record.model];
        if (createdModel) await createdModel.findByIdAndDelete(record.recordId);
      }
      importRow.status = "failed";
      importRow.action = "review";
      importRow.validationErrors = [{ code: "execution_failed", message: error.message }];
      batch.failedRows += 1;
    }
    await importRow.save();
    resultRows.push(importRow);
  }
  batch.status = batch.failedRows ? (batch.successfulRows ? "partial" : "failed") : "completed";
  batch.completedAt = new Date();
  await batch.save();
  return { batch, rows: resultRows };
};

module.exports = { executeImportBatch };
